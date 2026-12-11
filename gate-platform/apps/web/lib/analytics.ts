import { SITE_PATHS } from "./site-paths";

/** The Google tag (a Tag Manager container). It loads on public pages only, unless the visitor turned measurement off. */
export const GTM_ID = "GTM-PD9379WP";

/**
 * Where the tag may load: the marketing site, the help center, public class and organizer pages,
 * and the registration form. Never the signed-in dashboard, sign-in, or pages whose address
 * carries a person's email, order or ticket (/registered, /my, /pay, /cert, /invite).
 */
export function tagAllowedOn(hostname: string, pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (SITE_PATHS.has(path) || path === "/help" || path.startsWith("/help/") || path === "/site" || path.startsWith("/site/") || path.startsWith("/o/")) return true;
  if (path.startsWith("/c/")) return !path.endsWith("/registered");
  // On the app host "/" and "/badges" are the organizer's own pages.
  if (path === "/" || path === "/badges") return !hostname.startsWith("app.") && hostname !== "localhost" && hostname !== "127.0.0.1";
  return false;
}

/** Sends an event to the tag when it is loaded; does nothing otherwise. Never pass names or emails. */
export function track(event: string, params: Record<string, string | number> = {}): void {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: unknown[]; __ecTag?: boolean };
  if (w.__ecTag && Array.isArray(w.dataLayer)) w.dataLayer.push({ event, ...params });
}
