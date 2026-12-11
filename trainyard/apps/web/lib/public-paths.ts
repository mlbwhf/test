// The public site (marketing, pricing, guides, catalog, legal): the only pages that may carry Google
// Tag Manager. The app, class boards, planning rooms, student links (/join) and embeds never do.
const PREFIXES = ["/book", "/classes", "/compare", "/coverage", "/examples", "/guides", "/insights", "/integrations", "/methods", "/pricing", "/privacy", "/roadmaps", "/support", "/terms"];

export function isPublicPath(path: string): boolean {
  const p = path.split(/[?#]/)[0] || "/";
  return p === "/" || PREFIXES.some((x) => p === x || p.startsWith(x + "/"));
}

export const GTM_ID = "GTM-T8G22799";
export const CONSENT_KEY = "trainyard.cookies";

/** The Tag Manager snippet, with Google Consent Mode: everything denied until the visitor accepts. */
export function gtmSnippet(): string {
  return [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}",
    `var g=false;try{g=localStorage.getItem(${JSON.stringify(CONSENT_KEY)})==="granted"}catch(e){}`,
    "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:g?'granted':'denied',wait_for_update:500});",
    "gtag('js',new Date());",
    "dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});",
    `(function(d){var j=d.createElement('script'),n=d.currentScript&&d.currentScript.nonce;j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';if(n)j.setAttribute('nonce',n);d.head.appendChild(j);})(document);`,
  ].join("\n");
}
