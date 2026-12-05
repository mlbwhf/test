// Outbound email. SMTP when TRAINYARD_SMTP_URL is set (smtp://user:pass@host:587 or
// smtps://user:pass@host:465), otherwise a mailer that only logs, so a server without mail
// still runs and says plainly what it would have sent. Tests use the memory mailer.

import nodemailer, { type Transporter } from "nodemailer";

/** Which address a mail comes from: support@ for accounts, sign-up codes and invitations, billing@ for payments. */
export type Sender = "support" | "billing";

export const DEFAULT_FROM: Record<Sender, string> = { support: "Trainyard <support@trainyard.app>", billing: "Trainyard Billing <billing@trainyard.app>" };

export interface Mail {
  to: string;
  /** Defaults to support. */
  from?: Sender;
  subject: string;
  text: string;
  html?: string;
  /** Where a reply goes when not the sending address (a class invitation replies to the trainer). */
  replyTo?: string;
  /** Files sent with the mail (a class's record before it is deleted). */
  attachments?: { filename: string; content: string | Buffer; contentType: string }[];
}

export interface Mailer {
  /** True when mail really leaves the server. */
  readonly live: boolean;
  send(mail: Mail): Promise<void>;
}

/**
 * The footer on every mail that leaves the server: who sent it, the postal address
 * (TRAINYARD_POSTAL_ADDRESS), why the person got it, and where to ask or opt out.
 * Every Trainyard mail is a service message; marketing mail is not sent from here.
 */
export function mailFooter(env: NodeJS.ProcessEnv = process.env): { text: string; html: string } {
  const web = (env.TRAINYARD_WEB_URL?.split(",")[0]?.trim() || "https://trainyard.app").replace(/\/$/, "");
  const address = env.TRAINYARD_POSTAL_ADDRESS?.trim();
  const lines = [
    "You received this because of your Trainyard account, or because someone invited you through Trainyard. It is a service message about that account or invitation, not marketing.",
    "Did not expect it, or do not want invitations? Reply to this email and we will stop them.",
    `Trainyard${address ? ` · ${address}` : ""} · ${web}/privacy`,
  ];
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return {
    text: ["", "--", ...lines].join("\n"),
    html: `<hr style="border:none;border-top:1px solid #ddd;margin:24px 0 12px"><p style="font-size:12px;line-height:1.5;color:#666">${lines.map(esc).join("<br>")}</p>`,
  };
}

/** Adds the footer to a mail's text and, when it has one, its html. */
export function withFooter(mail: Mail, footer: { text: string; html: string }): Mail {
  const html = mail.html ? (/<\/body>/i.test(mail.html) ? mail.html.replace(/<\/body>/i, `${footer.html}</body>`) : mail.html + footer.html) : undefined;
  return { ...mail, text: mail.text + "\n" + footer.text, ...(html ? { html } : {}) };
}

export class SmtpMailer implements Mailer {
  readonly live = true;
  private readonly transport: Transporter;
  constructor(url: string, private readonly from: Record<Sender, string>, private readonly footer = mailFooter()) {
    this.transport = nodemailer.createTransport(url);
  }
  /** Connects and logs in without sending anything; throws with the mail service's answer. */
  async verify(): Promise<void> {
    await this.transport.verify();
  }
  async send(original: Mail): Promise<void> {
    const mail = withFooter(original, this.footer);
    const from = this.from[mail.from ?? "support"];
    // Replies go back to the address the mail came from, unless the mail names someone (the trainer).
    await this.transport.sendMail({ from, replyTo: mail.replyTo ?? from, to: mail.to, subject: mail.subject, text: mail.text, ...(mail.html ? { html: mail.html } : {}), ...(mail.attachments?.length ? { attachments: mail.attachments } : {}) });
  }
}

/** No SMTP configured: nothing is sent, and nothing is marked as sent. */
export class LogMailer implements Mailer {
  readonly live = false;
  async send(mail: Mail): Promise<void> {
    console.warn(`[mail] not sent (set TRAINYARD_SMTP_URL): to=${mail.to} subject="${mail.subject}"`);
    throw new Error("mail is not configured");
  }
}

export class MemoryMailer implements Mailer {
  readonly live = true;
  readonly sent: Mail[] = [];
  async send(mail: Mail): Promise<void> {
    this.sent.push(mail);
  }
}

export function mailerFromEnv(env: NodeJS.ProcessEnv = process.env): Mailer {
  const url = env.TRAINYARD_SMTP_URL;
  if (!url) return new LogMailer();
  return new SmtpMailer(url, senders(env), mailFooter(env));
}

/** TRAINYARD_MAIL_FROM sends account, sign-up and invitation mail; TRAINYARD_BILLING_FROM sends payment mail. */
export function senders(env: NodeJS.ProcessEnv = process.env): Record<Sender, string> {
  return { support: env.TRAINYARD_MAIL_FROM || DEFAULT_FROM.support, billing: env.TRAINYARD_BILLING_FROM || DEFAULT_FROM.billing };
}
