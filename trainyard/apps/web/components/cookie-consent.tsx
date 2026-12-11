"use client";

// Google Tag Manager on the public site, only with the visitor's consent. Nothing from Google loads
// until they accept the banner; declining (or never answering) keeps the page free of it. The
// banner and the loader sit in the public footer, so the app, classes and boards never load it.
// Google Consent Mode: analytics storage is granted on accept, advertising storage stays denied.
// The choice is kept in this browser (localStorage); "Cookie settings" in the footer reopens it.

import Link from "next/link";
import { useEffect, useState } from "react";

export const GTM_ID = "GTM-T8G22799";
const KEY = "trainyard.cookies";
const REOPEN = "trainyard:cookie-settings";

type W = Window & { dataLayer?: unknown[]; __trainyardGtm?: boolean };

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

function loadGtm() {
  const w = window as W;
  if (w.__trainyardGtm) return;
  w.__trainyardGtm = true;
  w.dataLayer = w.dataLayer || [];
  // gtag() must push the arguments object itself, as Google's snippet does.
  // eslint-disable-next-line prefer-rest-params
  const gtag = function (..._: unknown[]) { w.dataLayer!.push(arguments); };
  gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  gtag("js", new Date());
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(s);
}

/** Withdrawing consent: tell Google, clear its cookies on this site, and reload without it. */
function unloadGtm() {
  const w = window as W;
  if (!w.__trainyardGtm) return;
  // eslint-disable-next-line prefer-rest-params
  const gtag = function (..._: unknown[]) { w.dataLayer!.push(arguments); };
  gtag("consent", "update", { analytics_storage: "denied" });
  const host = location.hostname.split(".").slice(-2).join(".");
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0]!.trim();
    if (/^_ga|^_gid$|^_gat/.test(name)) for (const d of ["", `; domain=.${host}`, `; domain=${location.hostname}`]) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  }
  location.reload();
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
    if (v === "granted") loadGtm();
    else if (v !== "denied") setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(REOPEN, reopen);
    return () => window.removeEventListener(REOPEN, reopen);
  }, []);
  if (!open) return null;
  const choose = (v: "granted" | "denied") => {
    const was = read();
    write(v);
    setOpen(false);
    if (v === "granted") loadGtm();
    else if (was === "granted") unloadGtm();
  };
  const btn = (primary: boolean): React.CSSProperties => ({ cursor: "pointer", padding: "9px 18px", borderRadius: 99, border: "2px solid #0d1815", background: primary ? "#ffb627" : "#fffaf0", color: "#0d1815", font: "700 14px 'Helvetica Neue',Helvetica,Arial,sans-serif", boxShadow: "2px 2px 0 #0d1815" });
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="ty-cookie-title" style={{ position: "fixed", zIndex: 1000, left: "max(16px, env(safe-area-inset-left, 0px))", right: "max(16px, env(safe-area-inset-right, 0px))", bottom: "calc(16px + env(safe-area-inset-bottom, 0px))", margin: "0 auto", maxWidth: 720, background: "#fffaf0", color: "#0d1815", border: "2px solid #0d1815", borderRadius: 14, boxShadow: "5px 5px 0 #0d1815", padding: "16px 18px", display: "flex", flexWrap: "wrap", gap: "12px 18px", alignItems: "center" }}>
      <div style={{ flex: "1 1 320px", minWidth: 0, display: "grid", gap: 4 }}>
        <b id="ty-cookie-title" style={{ font: "800 16px 'Helvetica Neue',Helvetica,Arial,sans-serif" }}>Cookies on trainyard.app</b>
        <span style={{ font: "400 14px/1.45 'Helvetica Neue',Helvetica,Arial,sans-serif" }}>
          May we use Google Tag Manager and Google Analytics to see how visitors find and use these public pages? They set analytics cookies only if you accept. Classes, boards and the app never load them. <Link href="/privacy#cookies" style={{ color: "#0d1815", textDecoration: "underline" }}>Privacy policy</Link>
        </span>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" onClick={() => choose("denied")} style={btn(false)}>Decline</button>
        <button type="button" onClick={() => choose("granted")} style={btn(true)}>Accept</button>
      </div>
    </div>
  );
}
