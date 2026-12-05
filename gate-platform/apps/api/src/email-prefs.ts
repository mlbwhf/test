import { z } from "zod";
import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import type { Core } from "@gate/core";
import type { TicketSigner } from "./tickets.js";

// Unsubscribe from optional emails (surveys, badge notices, invitations) without signing in.
// The link carries the address and an HMAC over it, so it can't be forged for someone else.
// Opening the link only shows a button: mail scanners open links, and must not unsubscribe anyone.

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const optOutToken = (signer: TicketSigner, email: string) => signer.sign("optout", Buffer.from(email.trim().toLowerCase(), "utf8").toString("base64url"));
export const unsubscribeUrl = (publicUrl: string, signer: TicketSigner, email: string) => `${publicUrl}/public/v1/email/unsubscribe?t=${encodeURIComponent(optOutToken(signer, email))}`;

function page(title: string, body: string, form: { action: string; label: string } | null): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)} · EnrollClass</title></head>
<body style="margin:0;background:#f7f6f2;color:#14213d;font-family:system-ui,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif">
<main style="max-width:520px;margin:12vh auto 0;padding:0 24px">
<p style="margin:0 0 28px;font-weight:800;letter-spacing:-0.02em;font-size:18px">enrollclass</p>
<h1 style="margin:0 0 12px;font-size:28px;letter-spacing:-0.02em">${esc(title)}</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:1.55">${body}</p>
${form ? `<form method="post" action="${esc(form.action)}"><button type="submit" style="border:0;cursor:pointer;background:#3fcb7e;color:#14213d;font-weight:800;font-size:15px;padding:12px 22px;border-radius:999px">${esc(form.label)}</button></form>` : ""}
<p style="margin:32px 0 0;font-size:13px;color:#5a627a">Questions: <a href="mailto:support@enrollclass.com" style="color:#5a627a">support@enrollclass.com</a></p>
</main></body></html>`;
}

export function registerEmailPrefsRoutes(parent: FastifyInstance, deps: { core: Core; signer: TicketSigner }): void {
  void parent.register(async (app) => {
  // The page's button and mail apps post a form body; nothing in it is needed.
  app.addContentTypeParser("application/x-www-form-urlencoded", { parseAs: "string", bodyLimit: 4096 }, (_req, _body, done) => done(null, undefined));
  const r = app.withTypeProvider<ZodTypeProvider>();
  const Query = z.object({ t: z.string().min(1).max(600), undo: z.enum(["1"]).optional() });
  const emailOf = (t: string): string | undefined => {
    const id = deps.signer.check("optout", t);
    if (!id) return undefined;
    const email = Buffer.from(id, "base64url").toString("utf8");
    return /^[^\s@]+@[^\s@]+$/.test(email) ? email : undefined;
  };
  const bad = () => page("This link doesn't work", "The unsubscribe link is incomplete or was changed. Use the link in your most recent email, or write to us and we'll do it for you.", null);
  const path = "/public/v1/email/unsubscribe";

  r.get(path, { schema: { tags: ["public"], security: [], querystring: Query } }, async (req, reply) => {
    reply.type("text/html; charset=utf-8").header("cache-control", "no-store");
    const email = emailOf(req.query.t);
    if (!email) return reply.code(400).send(bad());
    const out = await deps.core.repos.emailOptOuts.has(email);
    const self = `${path}?t=${encodeURIComponent(req.query.t)}`;
    return out
      ? page("You're unsubscribed", `<strong>${esc(email)}</strong> no longer gets surveys, badge notices or invitations from EnrollClass. Messages about a class you register for (confirmations, joining links, receipts) are still sent.`, { action: `${self}&undo=1`, label: "Subscribe again" })
      : page("Unsubscribe?", `Stop surveys, badge notices and invitations to <strong>${esc(email)}</strong>. Messages about a class you register for (confirmations, joining links, receipts) are still sent.`, { action: self, label: "Unsubscribe" });
  });

  // The button on the page above, and one-click unsubscribe from mail apps (RFC 8058).
  r.post(path, { schema: { tags: ["public"], security: [], querystring: Query } }, async (req, reply) => {
    reply.type("text/html; charset=utf-8").header("cache-control", "no-store");
    const email = emailOf(req.query.t);
    if (!email) return reply.code(400).send(bad());
    const self = `${path}?t=${encodeURIComponent(req.query.t)}`;
    if (req.query.undo) {
      await deps.core.repos.emailOptOuts.remove(email);
      return page("You're subscribed again", `<strong>${esc(email)}</strong> will get surveys, badge notices and invitations again.`, { action: self, label: "Unsubscribe" });
    }
    await deps.core.repos.emailOptOuts.add(email, new Date());
    req.log.info("email opt-out recorded");
    return page("You're unsubscribed", `<strong>${esc(email)}</strong> no longer gets surveys, badge notices or invitations from EnrollClass. Messages about a class you register for (confirmations, joining links, receipts) are still sent.`, { action: `${self}&undo=1`, label: "Subscribe again" });
  });
  });
}
