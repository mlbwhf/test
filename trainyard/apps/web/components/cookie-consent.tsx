"use client";

// Google Tag Manager on the public site, with Google Consent Mode. The root layout puts the Tag
// Manager snippet in every public page (lib/public-paths.ts) with all consent denied, so Google can
// detect the container but sets no cookie. Accepting this banner grants analytics storage
// (advertising storage stays denied); declining, or never answering, keeps everything denied.
// The app, classes and boards never carry the snippet. The choice is kept in this browser
// (localStorage); "Cookie settings" in the footer reopens the banner.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CONSENT_KEY as KEY, isPublicPath } from "@/lib/public-paths";

const REOPEN = "trainyard:cookie-settings";

type W = Window & { dataLayer?: unknown[] };
const gtmOn = () => ((window as W).dataLayer ?? []).some((e) => !!e && typeof e === "object" && "gtm.start" in (e as object));

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function write(v: "granted" | "denied") {
  try {
    window.localStorage.setItem(KEY, v);
  } catch {
    /* private window: the choice lasts for this page only */
  }
}

function consent(analytics: "granted" | "denied") {
  const w = window as W;
  if (!w.dataLayer) return;
  // gtag() must push the arguments object itself, as Google's snippet does.
  // eslint-disable-next-line prefer-rest-params
  const gtag = function (..._: unknown[]) { w.dataLayer!.push(arguments); };
  gtag("consent", "update", { analytics_storage: analytics });
}

/** Withdrawing consent also removes the Google Analytics cookies already set on this site. */
function clearGaCookies() {
  const host = location.hostname.split(".").slice(-2).join(".");
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0]!.trim();
    if (/^_ga|^_gid$|^_gat/.test(name)) for (const d of ["", `; domain=.${host}`, `; domain=${location.hostname}`]) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  }
}

/** Moving from a public page into the app in the same tab: reload, so the app runs without Tag Manager. */
export function GtmGuard() {
  const path = usePathname();
  useEffect(() => {
    if (path && !isPublicPath(path) && gtmOn()) window.location.reload();
  }, [path]);
  return null;
}

/** The footer link that reopens the banner. */
export function CookieSettingsLink() {
  return (
    <button type="button" className="ly-linkbtn" onClick={() => window.dispatchEvent(new Event(REOPEN))} style={{ all: "unset", cursor: "pointer", textDecoration: "underline" }}>
      Cookie settings
    </button>
  );
}

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const v = read();
    if (v !== "granted" && v !== "denied") setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(REOPEN, reopen);
    return () => window.removeEventListener(REOPEN, reopen);
  }, []);
  if (!open) return null;
  const choose = (v: "granted" | "denied") => {
    write(v);
    setOpen(false);
    consent(v);
    if (v === "denied") clearGaCookies();
  };
  const btn = (primary: boolean): React.CSSProperties => ({ cursor: "pointer", padding: "9px 18px", borderRadius: 99, border: "2px solid #0d1815", background: primary ? "#ffb627" : "#fffaf0", color: "#0d1815", font: "700 14px 'Helvetica Neue',Helvetica,Arial,sans-serif", boxShadow: "2px 2px 0 #0d1815" });
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="ty-cookie-title" style={{ position: "fixed", zIndex: 1000, left: "max(16px, env(safe-area-inset-left, 0px))", right: "max(16px, env(safe-area-inset-right, 0px))", bottom: "calc(16px + env(safe-area-inset-bottom, 0px))", margin: "0 auto", maxWidth: 720, background: "#fffaf0", color: "#0d1815", border: "2px solid #0d1815", borderRadius: 14, boxShadow: "5px 5px 0 #0d1815", padding: "16px 18px", display: "flex", flexWrap: "wrap", gap: "12px 18px", alignItems: "center" }}>
      <div style={{ flex: "1 1 320px", minWidth: 0, display: "grid", gap: 4 }}>
        <b id="ty-cookie-title" style={{ font: "800 16px 'Helvetica Neue',Helvetica,Arial,sans-serif" }}>Cookies on trainyard.app</b>
        <span style={{ font: "400 14px/1.45 'Helvetica Neue',Helvetica,Arial,sans-serif" }}>
          May we use analytics cookies (Google Analytics, through Google Tag Manager) to see how visitors find and use these public pages? Nothing is stored on your device unless you accept. Classes, boards and the app never load them. <Link href="/privacy#cookies" style={{ color: "#0d1815", textDecoration: "underline" }}>Privacy policy</Link>
        </span>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" onClick={() => choose("denied")} style={btn(false)}>Decline</button>
        <button type="button" onClick={() => choose("granted")} style={btn(true)}>Accept</button>
      </div>
    </div>
  );
}
