"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GTM_ID, tagAllowedOn } from "@/lib/analytics";

type Choice = "granted" | "denied";
const COOKIE = "ec_consent";
const OPEN_EVENT = "ec:consent-open";
type TagWindow = Window & { dataLayer?: unknown[]; __ecTag?: boolean };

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

/** Nothing is requested from Google before this runs, and it only runs after "Accept". */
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
  gtag("js", new Date());
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.appendChild(s);
}

/**
 * Asks before the Google tag loads, on public pages only. "No thanks" and "Accept" weigh the
 * same; a browser's Global Privacy Control signal counts as "No thanks" without asking.
 */
export function Consent({ domain }: { domain: string }) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const allowed = tagAllowedOn(window.location.hostname, pathname);
    const w = window as TagWindow;
    // The tag must not follow someone into the dashboard or a page with their details: start that page clean.
    if (w.__ecTag && !allowed) return window.location.reload();
    if (!allowed) return setOpen(false);
    const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    const choice = savedChoice() ?? (gpc ? "denied" : null);
    if (choice === "granted") loadTag();
    setOpen(choice === null);
  }, [pathname]);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  const choose = useCallback((choice: Choice) => {
    saveChoice(choice, domain);
    setOpen(false);
    if (choice === "granted") return loadTag();
    // Withdrawn after the tag loaded: reload so it is gone from the page.
    if ((window as TagWindow).__ecTag) window.location.reload();
  }, [domain]);

  if (!open) return null;
  return (
    <div className="consent" role="region" aria-label="Cookies and measurement">
      <p>
        With your OK, EnrollClass loads Google Tag Manager to measure visits and how our advertising performs. Nothing is loaded from Google unless you accept.{" "}
        <a href="/privacy">Privacy policy</a>
      </p>
      <div className="consent-actions">
        <button type="button" className="consent-btn" onClick={() => choose("denied")}>
          No thanks
        </button>
        <button type="button" className="consent-btn" onClick={() => choose("granted")}>
          Accept
        </button>
      </div>
    </div>
  );
}

/** "Cookie settings": reopens the question so a choice can be changed at any time. */
export function ConsentLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className ?? "consent-link"} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      Cookie settings
    </button>
  );
}
