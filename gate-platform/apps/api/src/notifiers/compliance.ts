import type { EmailMessage, EmailOptOutRepo, Notifier } from "@gate/core";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface ComplianceOptions {
  /** Who operates the service, e.g. "EnrollClass, operated by Agile Agilist". */
  operator: string;
  /** The operator's postal address; anti-spam laws (CAN-SPAM, CASL) expect one in each message. */
  postalAddress?: string | undefined;
  optOuts: Pick<EmailOptOutRepo, "has">;
  /** A link that stops optional emails to this address, without signing in. */
  unsubscribeUrl: (email: string) => string;
  onSkip?: ((m: EmailMessage) => void) | undefined;
}

/**
 * Every email leaves through this: it says who sent it and from where, and optional
 * emails (surveys, badge notices, invitations) carry a working unsubscribe link and are
 * not sent to people who used it. Service messages are always sent.
 */
export class ComplianceNotifier implements Notifier {
  readonly provider: string;
  constructor(private readonly inner: Notifier, private readonly opts: ComplianceOptions) {
    this.provider = inner.provider;
  }

  async send(m: EmailMessage): Promise<void> {
    const optional = m.category === "optional";
    if (optional && (await this.opts.optOuts.has(m.to))) {
      this.opts.onSkip?.(m);
      return;
    }
    const sender = `Sent by ${this.opts.operator}${this.opts.postalAddress ? `, ${this.opts.postalAddress}` : ""}.`;
    const url = optional ? this.opts.unsubscribeUrl(m.to) : undefined;
    const why = url ? "Don't want emails like this one?" : "You're getting this because of your registration or your account.";
    const text = `${m.text}\n\n--\n${sender}\n${why}${url ? ` Unsubscribe: ${url}` : ""}`;
    const footer = `<p style="margin:28px 0 0;padding-top:14px;border-top:1px solid #e5e2d8;font-size:12px;line-height:1.5;color:#6b7280">${esc(sender)}<br>${esc(why)}${url ? ` <a href="${esc(url)}" style="color:#6b7280">Unsubscribe</a>` : ""}</p>`;
    const html = m.html.includes("</body>") ? m.html.replace("</body>", `<div style="max-width:560px;margin:0 auto;padding:0 24px 24px">${footer}</div></body>`) : `${m.html}${footer}`;
    await this.inner.send({
      ...m, text, html,
      ...(url ? { headers: { ...m.headers, "List-Unsubscribe": `<${url}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {}),
    });
  }
}
