import { SITE_PATHS } from "./site-paths";

/** The Google tag (a Tag Manager container). It loads on public pages only, unless the visitor turned measurement off. */
export const GTM_ID = "GTM-PD9379WP";

// Where the law asks for consent before cookies: there the tag runs with every consent signal
// "denied" (no cookies, no ad data), so Google is never told a visitor agreed to something they were not asked.
const CONSENT_REGIONS = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH"];

/** What the script in <head> leaves on the page for the rest of the app (components/consent.tsx). */
export type TagControl = {
  /** May the tag load on this page? */
  allowed(hostname: string, pathname: string): boolean;
  /** Did this visitor turn measurement off (or does their browser send Global Privacy Control)? */
  off(): boolean;
  /** Starts the tag once; later calls do nothing. */
  load(): void;
};
export type TagWindow = Window & { dataLayer?: unknown[]; __ecTag?: boolean; __ec?: TagControl };

/**
 * The Google tag, as the script the root layout prints in <head>. It is in the page source, where
 * Google's installation check and Tag Assistant look for it, and it starts before the app does.
 * This is the only copy of the rules, so the page source and the app cannot disagree:
 *
 * - It loads on the marketing site, the help center, public class and organizer pages and the
 *   registration form. Never on the signed-in dashboard, sign-in, or a page whose address carries
 *   a person's email, order or ticket (/registered, /my, /pay, /cert, /invite).
 * - It stays off when the visitor turned measurement off, or their browser sends Global Privacy
 *   Control and they never turned it on.
 */
export function tagScript(): string {
  return `(function(w,d){
var paths=${JSON.stringify([...SITE_PATHS])},regions=${JSON.stringify(CONSENT_REGIONS)};
var ec=w.__ec={
allowed:function(host,p){
p=p.length>1?p.replace(/\\/+$/,""):p;
if(paths.indexOf(p)>=0||p==="/help"||p.indexOf("/help/")===0||p==="/site"||p.indexOf("/site/")===0||p.indexOf("/o/")===0)return true;
if(p.indexOf("/c/")===0)return !/\\/registered$/.test(p);
if(p==="/"||p==="/badges")return host.indexOf("app.")!==0&&host!=="localhost"&&host!=="127.0.0.1";
return false;},
off:function(){
var m=/(?:^|; )ec_consent=(granted|denied)/.exec(d.cookie);
return m?m[1]==="denied":navigator.globalPrivacyControl===true;},
load:function(){
if(w.__ecTag)return;w.__ecTag=true;
w.dataLayer=w.dataLayer||[];
function gtag(){w.dataLayer.push(arguments);}
gtag("consent","default",{analytics_storage:"granted",ad_storage:"granted",ad_user_data:"granted",ad_personalization:"granted"});
gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",region:regions});
gtag("js",new Date());
var s=d.createElement("script");s.async=true;
s.src="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}";
d.head.appendChild(s);}};
if(ec.allowed(w.location.hostname,w.location.pathname)&&!ec.off())ec.load();
})(window,document);`;
}

/** Sends an event to the tag when it is loaded; does nothing otherwise. Never pass names or emails. */
export function track(event: string, params: Record<string, string | number> = {}): void {
  if (typeof window === "undefined") return;
  const w = window as TagWindow;
  if (w.__ecTag && Array.isArray(w.dataLayer)) w.dataLayer.push({ event, ...params });
}
