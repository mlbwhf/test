"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { TagControl, TagWindow } from "@/lib/analytics";

type Choice = "granted" | "denied";
const COOKIE = "ec_consent";
const CHANGED = "ec:measurement";

/** The tag's rules and loader, left on the page by the script in <head> (lib/analytics.ts). */
function control(): TagControl | undefined {
  return (window as TagWindow).__ec;
}

/** One choice for the marketing site and the app: the cookie is set on the parent domain. */
function saveChoice(choice: Choice, domain: string): void {
  const host = window.location.hostname;
  const shared = host === domain || host.endsWith(`.${domain}`) ? `; Domain=.${domain}` : "";
  document.cookie = `${COOKIE}=${choice}; Max-Age=${180 * 86_400}; Path=/${shared}; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

/**
 * The script in <head> starts the Google tag when a page is opened. This keeps it right as the
 * visitor moves between pages without a full load.
 */
export function GoogleTag() {
  const pathname = usePathname() ?? "/";
  useEffect(() => {
    const ec = control();
    if (!ec) return;
    const allowed = ec.allowed(window.location.hostname, pathname);
    // The tag must not follow someone into the dashboard or a page with their details: start that page clean.
    if ((window as TagWindow).__ecTag && !allowed) return window.location.reload();
    if (allowed && !ec.off()) ec.load();
  }, [pathname]);
  return null;
}

/** The off switch, in the footer and the privacy policy: turns the Google tag off (or back on) for this browser. */
export function MeasurementSwitch({ domain }: { domain: string }) {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const sync = () => setOff(control()?.off() ?? false);
    sync();
    window.addEventListener(CHANGED, sync);
    return () => window.removeEventListener(CHANGED, sync);
  }, []);
  const flip = () => {
    saveChoice(off ? "granted" : "denied", domain);
    window.dispatchEvent(new Event(CHANGED));
    // Off: reload so the tag is gone from this page. On: it starts with the next page.
    if (!off && (window as TagWindow).__ecTag) window.location.reload();
    else if (off && control()?.allowed(window.location.hostname, window.location.pathname)) control()?.load();
  };
  return (
    <button type="button" className="consent-link" onClick={flip} aria-pressed={off}>
      {off ? "Measurement is off (turn on)" : "Turn off measurement"}
    </button>
  );
}
