"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GTM_ID, tagAllowedOn } from "@/lib/analytics";

type Choice = "granted" | "denied";
const COOKIE = "ec_consent";
const CHANGED = "ec:measurement";
type TagWindow = Window & { dataLayer?: unknown[]; __ecTag?: boolean };

// Where the law asks for consent before cookies: there the tag runs with every consent signal
// "denied" (no cookies, no ad data), so Google is never told a visitor agreed to something they were not asked.
const CONSENT_REGIONS = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH"];

function savedChoice(): Choice | null {
  const m = /(?:^|; )ec_consent=(granted|denied)/.exec(document.cookie);
  return m ? (m[1] as Choice) : null;
}

/** One choice for the marketing site and the app: the cookie is set on the parent domain. */
function saveChoice(choice: Choice, domain: string): void {
  const host = window.location.hostname;
  const shared = host === domain || host.endsWith(`.${domain}`) ? `; Domain=.${domain}` : "";
  document.cookie = `${COOKIE}=${choice}; Max-Age=${180 * 86_400}; Path=/${shared}; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

/** Off when the visitor turned it off, or their browser sends Global Privacy Control and they never turned it on. */
function measurementOff(): boolean {
  const choice = savedChoice();
  if (choice) return choice === "denied";
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

function loadTag(): void {
  const w = window as TagWindow;
  if (w.__ecTag) return;
  w.__ecTag = true;
  w.dataLayer = w.dataLayer || [];
  const layer = w.dataLayer;
  // The Google tag reads the arguments object itself, so this cannot be an arrow function.
  function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  }
  gtag("consent", "default", { analytics_storage: "granted", ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
  gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", region: CONSENT_REGIONS });
  gtag("js", new Date());
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.appendChild(s);
}

/** Loads the Google tag on public pages, with no question asked, unless measurement is off for this visitor. */
export function GoogleTag() {
  const pathname = usePathname() ?? "/";
  useEffect(() => {
    const allowed = tagAllowedOn(window.location.hostname, pathname);
    // The tag must not follow someone into the dashboard or a page with their details: start that page clean.
    if ((window as TagWindow).__ecTag && !allowed) return window.location.reload();
    if (allowed && !measurementOff()) loadTag();
  }, [pathname]);
  return null;
}

/** The off switch, in the footer and the privacy policy: turns the Google tag off (or back on) for this browser. */
export function MeasurementSwitch({ domain }: { domain: string }) {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const sync = () => setOff(measurementOff());
    sync();
    window.addEventListener(CHANGED, sync);
    return () => window.removeEventListener(CHANGED, sync);
  }, []);
  const flip = () => {
    saveChoice(off ? "granted" : "denied", domain);
    window.dispatchEvent(new Event(CHANGED));
    // Off: reload so the tag is gone from this page. On: it starts with the next page.
    if (!off && (window as TagWindow).__ecTag) window.location.reload();
    else if (off && tagAllowedOn(window.location.hostname, window.location.pathname)) loadTag();
  };
  return (
    <button type="button" className="consent-link" onClick={flip} aria-pressed={off}>
      {off ? "Measurement is off (turn on)" : "Turn off measurement"}
    </button>
  );
}
