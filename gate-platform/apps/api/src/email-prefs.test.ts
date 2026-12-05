import { describe, expect, it } from "vitest";
import { InMemoryLedgerStore, Ledger } from "@gate/ledger";
import { Core, FakePaymentsAdapter, InMemoryNotifier, createInMemoryRepos } from "@gate/core";
import { buildApp } from "./app.js";
import { ComplianceNotifier } from "./notifiers/compliance.js";
import { optOutToken, unsubscribeUrl } from "./email-prefs.js";
import { TicketSigner } from "./tickets.js";

const SECRET = "test-ticket-secret-0123456789";

async function setup() {
  const repos = createInMemoryRepos();
  const core = new Core({ repos, ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
  const app = await buildApp({ core, env: "test", adminKey: "admin", ticketSecret: SECRET, publicUrl: "https://api.test", operator: { name: "EnrollClass, operated by Agile Agilist", postalAddress: "1 Main St, Toronto ON, Canada" } });
  const signer = new TicketSigner(SECRET);
  const inner = new InMemoryNotifier();
  const notifier = new ComplianceNotifier(inner, { operator: "EnrollClass, operated by Agile Agilist", postalAddress: "1 Main St, Toronto ON, Canada", optOuts: repos.emailOptOuts, unsubscribeUrl: (e) => unsubscribeUrl("https://api.test", signer, e) });
  return { app, repos, signer, inner, notifier };
}
const mail = (category?: "optional") => ({ key: "k", to: "Ada@Example.org", subject: "s", text: "Hello", html: "<p>Hello</p>", ...(category ? { category } : {}) });

describe("email footer and unsubscribe", () => {
  it("says who sent every email; optional ones carry an unsubscribe link", async () => {
    const { inner, notifier } = await setup();
    await notifier.send(mail());
    const service = inner.sent.at(-1)!;
    expect(service.text).toContain("Sent by EnrollClass, operated by Agile Agilist, 1 Main St, Toronto ON, Canada.");
    expect(service.text).not.toContain("Unsubscribe");
    expect(service.headers).toBeUndefined();

    await notifier.send(mail("optional"));
    const optional = inner.sent.at(-1)!;
    expect(optional.text).toMatch(/Unsubscribe: https:\/\/api\.test\/public\/v1\/email\/unsubscribe\?t=/);
    expect(optional.html).toContain(">Unsubscribe</a>");
    expect(optional.headers).toMatchObject({ "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" });
    expect(optional.headers!["List-Unsubscribe"]).toMatch(/^<https:\/\/api\.test\/public\/v1\/email\/unsubscribe\?t=.+>$/);
  });

  it("opening the link only asks; the button unsubscribes; optional emails then stop, service emails don't", async () => {
    const { app, repos, signer, inner, notifier } = await setup();
    const url = `/public/v1/email/unsubscribe?t=${encodeURIComponent(optOutToken(signer, "Ada@Example.org"))}`;

    const ask = await app.inject({ url });
    expect(ask.statusCode).toBe(200);
    expect(ask.body).toContain("Unsubscribe?");
    expect(await repos.emailOptOuts.has("ada@example.org")).toBe(false); // a mail scanner opening the link changes nothing

    // One-click from a mail app posts a form body.
    const done = await app.inject({ method: "POST", url, headers: { "content-type": "application/x-www-form-urlencoded" }, payload: "List-Unsubscribe=One-Click" });
    expect(done.statusCode).toBe(200);
    expect(done.body).toContain("You're unsubscribed");
    expect(await repos.emailOptOuts.has("ada@example.org")).toBe(true);

    const before = inner.sent.length;
    await notifier.send(mail("optional"));
    expect(inner.sent.length).toBe(before);
    await notifier.send(mail());
    expect(inner.sent.length).toBe(before + 1);

    const undo = await app.inject({ method: "POST", url: `${url}&undo=1`, headers: { "content-type": "application/x-www-form-urlencoded" }, payload: "" });
    expect(undo.body).toContain("subscribed again");
    expect(await repos.emailOptOuts.has("ada@example.org")).toBe(false);
  });

  it("refuses a forged link, and publishes who operates the service", async () => {
    const { app, repos, signer } = await setup();
    // The address of someone else, with a signature made for another address.
    const mine = optOutToken(signer, "mallory@example.org");
    const forged = `${optOutToken(signer, "ada@example.org").split(".")[0]}.${mine.split(".")[1]}`;
    const res = await app.inject({ method: "POST", url: `/public/v1/email/unsubscribe?t=${encodeURIComponent(forged)}` });
    expect(res.statusCode).toBe(400);
    expect(await repos.emailOptOuts.has("ada@example.org")).toBe(false);
    expect((await app.inject("/public/v1/operator")).json()).toEqual({ name: "EnrollClass, operated by Agile Agilist", postalAddress: "1 Main St, Toronto ON, Canada", copyrightAgentEmail: "support@enrollclass.com" });
  });
});
