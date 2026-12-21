import { CopyButton } from "@/components/copy-button";
import { publicApiUrl } from "@/lib/urls";

/**
 * The code an organizer pastes on their own website: the schedule widget (list, calendar and
 * registration) as a snippet, as an iframe for site builders that block scripts, and as a plain
 * link. With a course it shows that course's dates; without, every course in one calendar.
 */
export function WebsiteEmbed({ orgId, course }: { orgId: string; course?: string }) {
  const api = publicApiUrl();
  const pk = process.env.STRIPE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  const code = [
    "<div data-gate-schedule",
    `     data-gate-api="${api}"`,
    `     data-gate-org="${orgId}"`,
    ...(course ? [`     data-gate-course="${course}"`] : []),
    ...(pk ? [`     data-gate-stripe-pk="${pk}"`] : []),
    '     data-gate-ink="#0b1320" data-gate-accent="#16a34a"></div>',
    `<script src="${api}/widget/v1/gate-schedule.js" async></script>`,
  ].join("\n");
  const link = `${api}/widget/v1/embed?org=${encodeURIComponent(orgId)}${course ? `&course=${encodeURIComponent(course)}` : ""}`;
  const frameId = course ? `enrollclass-${course}` : "enrollclass-schedule";
  const frame = [
    `<iframe id="${frameId}" src="${link}"`,
    '        title="Class schedule" loading="lazy"',
    '        style="width:100%;height:900px;border:0"></iframe>',
    // Optional: lets the frame grow and shrink with its content where the site allows scripts.
    `<script>addEventListener("message",function(e){if(e.origin==="${new URL(api).origin}"&&e.data&&e.data.type==="enrollclass:height")document.getElementById("${frameId}").style.height=e.data.height+"px"})</script>`,
  ].join("\n");
  const plugin = `${api}/widget/v1/enrollclass-wordpress.zip`;
  const shortcode = course ? `[enrollclass course="${course}"]` : "[enrollclass]";
  return (
    <>
      <div className="subsection">
        <h3>WordPress plugin</h3>
        <p className="hint">
          For WordPress sites: download the plugin, then in WordPress open <strong>Plugins → Add New → Upload Plugin</strong>, choose the file and activate it. Under{" "}
          <strong>Settings → EnrollClass</strong>, paste your organization ID. Then add the <strong>EnrollClass schedule</strong> block to a page, or paste the shortcode.
        </p>
        <div className="section-actions">
          <a className="pill-btn" href={plugin} download>
            Download the plugin
          </a>
          <CopyButton text={orgId} label="Copy organization ID" />
          <CopyButton text={shortcode} label="Copy shortcode" />
        </div>
        <p className="hint">
          Organization ID: <code>{orgId}</code>. Shortcode for this {course ? "course" : "calendar"}: <code>{shortcode}</code>. The plugin follows your site&apos;s language
          (English, French, Spanish) and takes card payments without any key.
        </p>
      </div>
      <div className="subsection">
        <h3>Paste the code{course ? "" : " (any website)"}</h3>
        <p className="hint">For Webflow, Squarespace, Shopify, plain HTML, and WordPress without the plugin. It takes your site&apos;s font and sits in the page like your own content.</p>
        <pre className="code-block">{code}</pre>
        <div className="section-actions">
          <CopyButton text={code} label="Copy widget code" />
        </div>
        <p className="hint">
          Change <code>data-gate-ink</code> and <code>data-gate-accent</code> to your brand colours, <code>data-gate-title</code> to rename the heading, and add{" "}
          <code>data-gate-sidebar=&quot;off&quot;</code> to hide the next-date card. Link straight to a date with <code>?gate_date=2026-11-20</code> on your page&apos;s address.
        </p>
        <p className="hint">
          The widget is in English, French or Spanish and follows the language your page declares. To set it yourself, add <code>data-gate-lang=&quot;fr&quot;</code> or{" "}
          <code>data-gate-lang=&quot;es&quot;</code>. Course and ticket names stay as you wrote them.
        </p>
        <p className="hint">
          Registrations on EnrollClass&apos;s own pages pass a Cloudflare browser check against bots. To run it on your website too, ask support to list your hostname,
          then add <code>data-gate-turnstile=&quot;your site key&quot;</code> to the tag above.
        </p>
      </div>
      <div className="subsection">
        <h3>Or add it as an iframe</h3>
        <p className="hint">
          For site builders that block pasted scripts. The second line makes the frame as tall as its content; if your builder removes it, the schedule scrolls inside the
          frame, so set <code>height</code> to suit your page.
        </p>
        <pre className="code-block">{frame}</pre>
        <div className="section-actions">
          <CopyButton text={frame} label="Copy iframe code" />
        </div>
        <p className="hint">
          Add <code>&amp;ink=%230b1320</code>, <code>&amp;accent=%2316a34a</code>, <code>&amp;title=Upcoming%20classes</code> or <code>&amp;sidebar=off</code> to the address to
          change colours, the heading or the next-date card, and <code>&amp;lang=fr</code> or <code>&amp;lang=es</code> for French or Spanish.
        </p>
      </div>
      <div className="subsection">
        <h3>Or use the link</h3>
        <p className="hint">For tools that embed a web address (Wix &quot;Embed a site&quot;, Google Sites, Notion), or to share the schedule on its own.</p>
        <pre className="code-block">{link}</pre>
        <div className="section-actions">
          <CopyButton text={link} label="Copy link" />
        </div>
      </div>
    </>
  );
}
