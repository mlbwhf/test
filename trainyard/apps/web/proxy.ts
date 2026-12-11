// Runs before every page: sets a Content Security Policy with a fresh nonce per request.
// Next.js reads the nonce from the policy and puts it on its own scripts; the root layout
// puts it on the one inline script we add. 'strict-dynamic' lets those scripts load the
// chunks they need and nothing else. Static files (fonts, images, robots, sitemap) skip it.
//
// Embedding: the Jira app and the Azure DevOps extension show pages in an iframe through
// /embed/<page>. Those requests, and any document the browser loads into a frame
// (Sec-Fetch-Dest: iframe, so navigating inside the frame keeps working), are served the same
// page without the navigation and with frame-ancestors limited to TRAINYARD_FRAME_ANCESTORS.
// Everything else still refuses to be framed.

import { NextResponse, type NextRequest } from "next/server";

// Forge Custom UI runs on Atlassian's CDN inside the Jira site; Azure DevOps extensions run on
// the gallery CDN inside dev.azure.com. Narrow this to your own site in production, e.g.
// "https://acme.atlassian.net https://*.atlassian-dev.net".
const DEFAULT_FRAME_ANCESTORS = "https://*.atlassian.net https://*.atlassian-dev.net https://dev.azure.com https://*.visualstudio.com https://*.gallerycdn.vsassets.io";

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const embedPath = path === "/embed" || path.startsWith("/embed/");
  const embed = embedPath || req.headers.get("sec-fetch-dest") === "iframe";
  // Unset or empty: the default hosts. "'none'" turns embedding off.
  const configured = process.env.TRAINYARD_FRAME_ANCESTORS?.trim().replace(/^'?none'?$/i, "'none'");
  const ancestors = configured || DEFAULT_FRAME_ANCESTORS;
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV !== "production";
  const api = process.env.TRAINYARD_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_TRAINYARD_API_URL ?? "http://localhost:4100";
  const mirrorApi = process.env.TRAINYARD_PUBLIC_API_MIRROR?.trim();
  const csp = [
    "default-src 'self'",
    // Stripe.js (in-page payment) loads from js.stripe.com and talks to api.stripe.com; its card
    // fields are iframes from js.stripe.com, 3-D Secure challenges from hooks.stripe.com.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://js.stripe.com${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    // Google Tag Manager and Google Analytics, loaded on public pages only after the visitor accepts
    // the cookie banner (components/cookie-consent.tsx); the script itself comes in through 'strict-dynamic'.
    "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com",
    "font-src 'self'",
    `connect-src 'self' ${api}${mirrorApi ? ` https://${mirrorApi}` : ""} https://api.stripe.com https://r.stripe.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com${dev ? " ws: http://localhost:* http://127.0.0.1:*" : ""}`,
    // The /book page shows Google Calendar appointment schedules in place; a class's PI Planning
    // exercises show the planning room (/embed/planning-room) in place.
    // A class exercise built in Flowise shows the learner's own agent in place: Flowise Cloud, our own
    // Flowise (a trainyard.app subdomain), plus
    // the hosts of a self-hosted Flowise named in TRAINYARD_FRAME_SRC (space-separated origins).
    `frame-src 'self' https://www.googletagmanager.com https://js.stripe.com https://hooks.stripe.com https://calendar.google.com https://*.flowiseai.com https://*.trainyard.app${(process.env.TRAINYARD_FRAME_SRC ?? "").split(/\s+/).filter((h) => /^https:\/\/[a-z0-9.*-]+(:\d+)?$/i.test(h)).map((h) => ` ${h}`).join("")}`,
    `frame-ancestors ${embed ? `'self' ${ancestors}` : "'none'"}`,
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  // The signed-in shell picks its space theme from the path before the first paint.
  requestHeaders.set("x-pathname", req.nextUrl.pathname);
  requestHeaders.set("content-security-policy", csp);
  if (embed) requestHeaders.set("x-embed", "1");
  else requestHeaders.delete("x-embed");
  let res: NextResponse;
  if (embedPath) {
    const url = req.nextUrl.clone();
    url.pathname = path.slice("/embed".length) || "/dashboards";
    res = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  } else {
    res = NextResponse.next({ request: { headers: requestHeaders } });
  }
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|fonts/|icon.svg|og.png|llms.txt|llms-full.txt|robots.txt|sitemap.xml|7c1e4b9a2f6d48e3b05a9c7d3e1f2a64.txt).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
