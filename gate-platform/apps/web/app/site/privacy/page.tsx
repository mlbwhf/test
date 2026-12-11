import type { Metadata } from "next";
import { LegalPage, OPERATOR, PostalLine } from "../legal";
import { MeasurementSwitch } from "@/components/consent";

const DOMAIN = (process.env.GATE_DOMAIN ?? "enrollclass.com").toLowerCase();

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" intro="What EnrollClass collects, why, where it is kept, and the choices you have.">
      <h2>1. Controller</h2>
      <p>{OPERATOR} is the controller for the platform itself (provider accounts, billing, security logs). For learner data submitted through a provider's registration page, the provider is an independent controller and EnrollClass processes that data on the provider's behalf to run the registration.</p>

      <h2>2. What we collect</h2>
      <ul>
        <li><strong>Learners:</strong> name, email, company and billing address when given, the cohort registered for, invoices, and the status of the registration (paid, transferred, cancelled, certificate issued).</li>
        <li><strong>Payment details:</strong> card numbers are entered directly into Stripe and never reach EnrollClass servers. We keep Stripe's reference to the payment, the amount, and the last four digits where Stripe provides them.</li>
        <li><strong>Providers:</strong> business name, contact email, Stripe account reference, course and cohort content, and dashboard activity.</li>
        <li><strong>Technical:</strong> request logs with IP address and timing for security and troubleshooting, retained for 30 days. Logs do not contain query strings, credentials, or email addresses.</li>
      </ul>

      <h2>3. Why we use it</h2>
      <p>To confirm and manage registrations, send confirmation, reminder and certificate emails, hold and release funds, prevent fraud, meet tax and accounting obligations, and support users. Providers may use our AI drafting tools on their own course descriptions and messages; learner records are not used to train any model.</p>

      <h2>4. Who else sees it</h2>
      <p>Subprocessors, each bound by their own data protection terms: Stripe (payments and provider payouts), Resend (transactional email), Hostinger (hosting, Netherlands), Cloudflare (DNS, email routing, and Turnstile, a check that a sign-in or registration form is filled in by a person; it sees your IP address on those forms only), Anthropic (AI drafting for providers, prompt content only), Google (Tag Manager, visit statistics and advertising measurement, on public pages unless you turn it off). Optional integrations a provider enables, such as Zoom, Microsoft Teams or HubSpot, receive the attendee details needed for that integration. We do not sell personal data.</p>

      <h2>5. Where it lives and how long</h2>
      <p>Production data is stored in the European Union (Netherlands) with encrypted backups. Registration and financial records are kept for seven years to satisfy tax and accounting rules, then deleted. A provider can request deletion of a learner's non-financial details at any time; we also honour requests from learners directly where the provider has closed its account.</p>

      <h2>6. Your rights</h2>
      <p>Depending on where you live (including under GDPR, UK GDPR, PIPEDA and provincial Canadian law) you may ask to access, correct, export or delete your personal data, or object to certain processing. Learners should contact their provider first, since the provider owns the registration; or write to us and we will route the request. We answer within 30 days.</p>

      <h2>7. Cookies and measurement</h2>
      <p>The dashboard and learner pages use only strictly necessary cookies for sign-in and form protection. On the public pages (this site, the help center, class pages and the registration form) we load Google Tag Manager, which we use for visit statistics and to measure our advertising through Google; Google sees your IP address and may set its own cookies. For visitors in the European Economic Area, the United Kingdom and Switzerland the tag runs without cookies and without advertising data. You can turn it off for your browser at any time: <MeasurementSwitch domain={DOMAIN} />. That choice is kept for 180 days in one cookie (ec_consent). If your browser sends a Global Privacy Control signal, the tag is off unless you turn it on.</p>
      <p>The Google tag never loads on the dashboard, on sign-in, or on pages for a ticket, an order, an invoice or a certificate, and we do not send it names or email addresses. No page records your session, keystrokes or mouse movements. Otherwise fonts and scripts are served from our own servers; the only other outside scripts are Stripe&apos;s on payment forms and Cloudflare Turnstile on sign-in and registration forms. A provider&apos;s class page may show a video the provider chose, played from YouTube in its privacy-enhanced mode or from Vimeo with tracking off, and a badge image kept on the provider&apos;s badge platform; those services see your IP address when that page loads.</p>

      <h2>8. Emails</h2>
      <p>We send service messages about a registration or an account: confirmations, joining links, reminders, receipts, invoices, certificates and sign-in links. These are always sent. Feedback surveys, badge notices and team invitations carry an unsubscribe link; once you use it we stop sending those to your address. We do not send newsletters or advertising, and we do not sell or rent email addresses. Every email names who sent it.</p>

      <h2>9. Children</h2>
      <p>EnrollClass is for professional training and is not directed to children. Accounts and purchases are for people aged 18 or over. We do not knowingly collect personal information from children under 13; if we learn that we have, we delete it. Write to <a href="mailto:privacy@enrollclass.com">privacy@enrollclass.com</a> if you think a child has given us information.</p>

      <h2>10. Security</h2>
      <p>Traffic is encrypted in transit, the database is reachable only from the application, credentials are stored hashed, and access to production is limited to named staff using key-based authentication. Report a vulnerability to <a href="mailto:security@enrollclass.com">security@enrollclass.com</a>.</p>

      <h2>11. Contact</h2>
      <p>Privacy questions and requests: <a href="mailto:privacy@enrollclass.com">privacy@enrollclass.com</a>. You may also complain to your local data protection authority.<PostalLine /></p>
    </LegalPage>
  );
}
