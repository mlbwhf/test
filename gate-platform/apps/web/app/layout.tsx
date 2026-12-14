import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./fonts.css";
import "./globals.css";
import { GoogleTag } from "@/components/consent";
import { tagScript } from "@/lib/analytics";

// Brand type: Bricolage Grotesque for display, Instrument Sans for body, IBM Plex Mono for
// money, dates and labels. Served from /fonts (app/fonts.css), so builds need no network.

export const metadata: Metadata = {
  // Absolute URLs (canonical links, share images) resolve against the marketing site.
  metadataBase: new URL(`https://${process.env.GATE_DOMAIN ?? "enrollclass.com"}`),
  title: { default: "EnrollClass", template: "%s · EnrollClass" },
  openGraph: { siteName: "EnrollClass", type: "website" },
  twitter: { card: "summary_large_image" },
  description: "Payments and enrollment for professional training businesses",
};

// Bare document shell. The organizer chrome (top bar + nav) lives in
// app/(organizer)/layout.tsx; the learner self-service pages under /my get
// their own header in app/my/layout.tsx and never render dashboard links;
// the public marketing site lives under app/site and is reached through proxy.ts.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* The Google tag, in the page source. It decides for itself where it may run (lib/analytics.ts). */}
        <script dangerouslySetInnerHTML={{ __html: tagScript() }} />
      </head>
      <body>
        {children}
        <GoogleTag />
      </body>
    </html>
  );
}
