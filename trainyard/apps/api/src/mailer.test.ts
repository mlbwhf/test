import { describe, expect, it } from "vitest";
import { mailFooter, senders, withFooter } from "./mailer.js";

describe("mail senders", () => {
  it("sends account mail from support and payment mail from billing, each overridable", () => {
    expect(senders({})).toEqual({ support: "Trainyard <support@trainyard.app>", billing: "Trainyard Billing <billing@trainyard.app>" });
    expect(senders({ TRAINYARD_MAIL_FROM: "Help <help@x.io>", TRAINYARD_BILLING_FROM: "Pay <pay@x.io>" })).toEqual({ support: "Help <help@x.io>", billing: "Pay <pay@x.io>" });
  });
});

describe("mail footer", () => {
  it("says who sent it, the postal address, why, and how to stop it", () => {
    const f = mailFooter({ TRAINYARD_POSTAL_ADDRESS: "1 Rail St, Toronto ON M5V 1A1, Canada", TRAINYARD_WEB_URL: "https://trainyard.app/,https://www.trainyard.app" });
    expect(f.text).toContain("1 Rail St, Toronto ON M5V 1A1, Canada");
    expect(f.text).toContain("because of your Trainyard account");
    expect(f.text).toContain("Reply to this email and we will stop them");
    expect(f.text).toContain("https://trainyard.app/privacy");
    expect(mailFooter({}).text).not.toContain("undefined");
  });
  it("is added to the text, and to the html before </body>", () => {
    const f = mailFooter({ TRAINYARD_POSTAL_ADDRESS: "A & B <St>" });
    const m = withFooter({ to: "a@x.io", subject: "s", text: "Hello", html: "<html><body><p>Hello</p></body></html>" }, f);
    expect(m.text.startsWith("Hello\n")).toBe(true);
    expect(m.text).toContain("A & B <St>");
    expect(m.html).toMatch(/A &amp; B &lt;St&gt;.*<\/body><\/html>$/s);
    expect(withFooter({ to: "a@x.io", subject: "s", text: "Hi" }, f).html).toBeUndefined();
  });
});
