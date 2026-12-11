// The public site (marketing, pricing, guides, catalog, legal): the only pages that may carry Google
// Tag Manager. The app, class boards, planning rooms, student links (/join) and embeds never do.
const PREFIXES = ["/book", "/classes", "/compare", "/coverage", "/examples", "/guides", "/insights", "/integrations", "/methods", "/pricing", "/privacy", "/roadmaps", "/support", "/terms"];

export function isPublicPath(path: string): boolean {
  const p = path.split(/[?#]/)[0] || "/";
  return p === "/" || PREFIXES.some((x) => p === x || p.startsWith(x + "/"));
}

export const GTM_ID = "GTM-T8G22799";
export const CONSENT_KEY = "trainyard.cookies";

/** Google Consent Mode defaults: analytics on unless the visitor turned it off in Cookie settings; advertising always off. Runs before Tag Manager. */
export function consentSnippet(): string {
  return [
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}",
    `var g=true;try{g=localStorage.getItem(${JSON.stringify(CONSENT_KEY)})!=="denied"}catch(e){}`,
    "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:g?'granted':'denied',wait_for_update:500});",
  ].join("\n");
}

/** Google's Tag Manager snippet, verbatim as the container's install page gives it. */
export function gtmSnippet(): string {
  return `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`;
}
