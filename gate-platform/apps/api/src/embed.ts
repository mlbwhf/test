// The schedule widget as a page of its own, for websites that only take an iframe or a link
// (Wix, Google Sites, Notion and the like). It is the same widget organizers paste as code;
// here it fills the frame and tells the page around it how tall it is.

export interface EmbedOptions {
  /** Base URL of this API. */
  api: string;
  org: string;
  /** Course slug; left out, every course the organizer runs. */
  course?: string | undefined;
  currency?: string | undefined;
  title?: string | undefined;
  ink?: string | undefined;
  accent?: string | undefined;
  /** false hides the next-date card. */
  sidebar?: boolean | undefined;
  stripePk?: string | undefined;
  /** Language of the schedule's own text: "en", "fr" or "es" (English unless set; a frame has no host page to follow). */
  lang?: string | undefined;
}

const TITLES: Record<string, string> = { fr: "Calendrier des formations", es: "Calendario de clases" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The message the frame posts to the page around it whenever its height changes. */
export const EMBED_HEIGHT_MESSAGE = "enrollclass:height";

export function embedPage(o: EmbedOptions): string {
  const lang = o.lang?.toLowerCase().split("-")[0] ?? "en";
  const attrs = [
    ["data-gate-api", o.api],
    ["data-gate-org", o.org],
    ["data-gate-course", o.course],
    ["data-gate-currency", o.currency],
    ["data-gate-title", o.title],
    ["data-gate-ink", o.ink],
    ["data-gate-accent", o.accent],
    ["data-gate-sidebar", o.sidebar === false ? "off" : undefined],
    ["data-gate-stripe-pk", o.stripePk],
    ["data-gate-lang", o.lang ? lang : undefined],
  ].filter((a): a is [string, string] => typeof a[1] === "string" && a[1] !== "").map(([k, v]) => `${k}="${esc(v)}"`).join(" ");
  return `<!doctype html>
<html lang="${esc(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${TITLES[lang] ?? "Class schedule"}</title>
<style>html,body{margin:0;background:transparent}body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;padding:2px}.gs-root{margin:0 auto!important}</style>
</head><body>
<div data-gate-schedule ${attrs}></div>
<script src="${esc(o.api)}/widget/v1/gate-schedule.js"></script>
<script>(function(){var last=0;function send(){var h=Math.ceil(document.documentElement.getBoundingClientRect().height);if(h&&h!==last){last=h;try{parent.postMessage({type:"${EMBED_HEIGHT_MESSAGE}",height:h},"*")}catch(e){}}}if(window.ResizeObserver){new ResizeObserver(send).observe(document.documentElement)}else{setInterval(send,500)}window.addEventListener("load",send);send()})();</script>
</body></html>`;
}
