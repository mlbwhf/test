import type { Metadata } from "next";
import { LegalPage, OPERATOR, PostalLine } from "../legal";

export const metadata: Metadata = { title: "Copyright policy" };
export const dynamic = "force-dynamic";

export default function Copyright() {
  return (
    <LegalPage title="Copyright policy" intro="How to report content on EnrollClass that copies your work, and what we do about it.">
      <h2>1. What providers upload</h2>
      <p>Training providers upload their own course descriptions, images, logos and badge artwork. They confirm they have the right to use everything they upload. EnrollClass hosts that content for them and does not review it before it is published.</p>

      <h2>2. Reporting an infringement</h2>
      <p>If you believe content on EnrollClass infringes your copyright, send a notice to our designated copyright agent with:</p>
      <ul>
        <li>your name, postal address, phone number and email address;</li>
        <li>the work you say was copied, or a link to it;</li>
        <li>the exact page address (URL) on EnrollClass of the content you want removed;</li>
        <li>a statement that you believe in good faith that the use is not authorized by the copyright owner, its agent or the law;</li>
        <li>a statement, under penalty of perjury, that the notice is accurate and that you are the owner or are authorized to act for the owner;</li>
        <li>your physical or electronic signature.</li>
      </ul>

      <h2>3. Designated copyright agent</h2>
      <p>
        Copyright Agent, {OPERATOR}. Email: <a href="mailto:support@enrollclass.com?subject=Copyright%20notice">support@enrollclass.com</a>, with the subject &quot;Copyright notice&quot;.
        <PostalLine lead="Post:" />
      </p>

      <h2>4. What happens next</h2>
      <p>When a notice is complete we remove the content, or switch off access to it, promptly, and tell the provider who uploaded it and why. Notices sent under Canada&apos;s Copyright Act are forwarded to the provider concerned.</p>

      <h2>5. If your content was removed by mistake</h2>
      <p>A provider whose content was removed can send the agent a counter-notice with: their name, postal address, phone number and email address; the content removed and where it appeared; a statement, under penalty of perjury, that they believe in good faith it was removed by mistake or misidentification; their consent to the jurisdiction of the courts where they are located (or, outside the United States, of any court where EnrollClass can be found) and to accept service from the person who sent the notice; and their signature. We pass the counter-notice to the person who complained, and restore the content 10 to 14 business days later unless they tell us they have gone to court.</p>

      <h2>6. Repeat infringers</h2>
      <p>We close the accounts of providers who repeatedly upload infringing content.</p>

      <h2>7. Misuse</h2>
      <p>Knowingly sending a false notice or counter-notice can make you liable for damages. If you are not sure whether something infringes, ask a lawyer first.</p>
    </LegalPage>
  );
}
