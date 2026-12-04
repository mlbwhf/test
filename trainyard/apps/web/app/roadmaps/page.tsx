import type { Metadata } from "next";
import Link from "next/link";
import { ModulePage } from "@/components/module-page";
import { ROADMAP_FAQ } from "@/lib/public";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "SAFe roadmap tool: portfolio, solution and PI roadmaps with milestones and outcomes",
  description: "Draw the forecast, not a promise: a portfolio roadmap over one to three years, a solution roadmap over six PIs and a PI roadmap over three, with milestones, releases, committed versus forecast work and an outcome-driven view. Free to start, open source.",
  alternates: { canonical: "/roadmaps" },
  openGraph: { title: "SAFe roadmaps on Trainyard", description: "Portfolio, solution and PI roadmaps on one board, with milestones, releases and outcomes.", url: "/roadmaps", type: "website" },
};

// Lanes and cards for the animated hero: [lane, start PI, length, label, kind, committed].
const BARS: [number, number, number, string, "epic" | "enabler" | "feature", boolean][] = [
  [0, 0, 1, "GPS", "epic", true], [0, 1, 2, "Follow route", "epic", true], [0, 3, 2, "Make turns", "epic", false], [0, 5, 3, "Mapping", "enabler", false],
  [1, 0, 2, "Cameras", "enabler", true], [1, 2, 2, "Stay in lane", "epic", true], [1, 4, 3, "Traffic laws", "epic", false],
  [2, 0, 1, "Radar", "enabler", true], [2, 1, 2, "Ultrasonic", "enabler", true], [2, 5, 3, "Self-park", "epic", false],
];
const MILES: [number, string, boolean][] = [[0.5, "Suppliers' event", false], [4.5, "Route v1.0", true], [6.5, "Field test", false]];
const HORIZONS: [string, string, string, string][] = [
  ["PORTFOLIO · 1–3 YEARS", "Where the portfolio is heading", "Epics and enablers across years, in the coarse grain a forecast deserves. Certainty fades from quarters to half years to years, and the board shows it.", "#ffe27a"],
  ["SOLUTION · 6 PIs", "What the solution needs, in order", "Capabilities and enablers sequenced over six Planning Intervals, with the releases and external milestones that pin them.", "#5ff0e0"],
  ["PI ROADMAP · 3 PIs", "What the trains commit next", "The next PI is committed, the two after are forecast. Solid cards are commitments, dashed cards are forecasts, and nobody confuses the two.", "#b9c6ff"],
  ["OUTCOMES", "Why any of it matters", "Rows are ART outcomes, roofshots and moonshots, with the measurable signals that prove each one is happening. Epics link to the objective they serve.", "#ff9fc6"],
];

export default function RoadmapsPage() {
  const base = siteUrl();
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Trainyard roadmaps", applicationCategory: "BusinessApplication", operatingSystem: "Web, self-hosted", url: `${base}/roadmaps`, description: metadata.description, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, featureList: HORIZONS.map((h) => `${h[1]}: ${h[2]}`) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: ROADMAP_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <ModulePage crumb={{ href: "/roadmaps", label: "Roadmaps" }} jsonLd={jsonLd}>
      <header className="mp-hero">
        <div className="mp-split">
          <div>
            <div className="eyebrow">ROADMAPS · PORTFOLIO, SOLUTION AND PI</div>
            <h1>
              Draw the <span className="hl" style={{ background: "#5ff0e0" }}>forecast.</span> Not a promise.
            </h1>
            <p className="lede">One board for every horizon. Stretch epics across Planning Intervals, pin milestones and releases, and commit only the next PI.</p>
            <div className="ctas">
              <Link href="/#join" className="pill navy">Start free</Link>
              <Link href="/examples/okrs-kpis" className="pill">See outcomes in action</Link>
            </div>
          </div>
          <figure className="rmd" aria-label="Animated example roadmap: three ARTs across eight Planning Intervals, with milestones and a release">
            <div className="rmd-miles">
              {MILES.map(([at, t, rel], i) => (
                <span key={t} style={{ left: `${(at / 8) * 100}%`, animationDelay: `${900 + i * 160}ms` }} className={rel ? "rel" : ""}><b>{t}</b><i /></span>
              ))}
            </div>
            <div className="rmd-pis">{Array.from({ length: 8 }, (_, i) => <span key={i} className={i < 3 ? "now" : ""}>PI {i + 1}</span>)}</div>
            {[0, 1, 2].map((lane) => (
              <div key={lane} className="rmd-lane">
                <span className="rmd-name">ART {lane + 1}</span>
                <div className="rmd-track">
                  {BARS.filter((b) => b[0] === lane).map(([, s, len, t, kind, c], i) => (
                    <span key={t} className={`rmd-bar ${kind}${c ? "" : " fc"}`} style={{ left: `calc(${(s / 8) * 100}% + 2px)`, width: `calc(${(len / 8) * 100}% - 4px)`, animationDelay: `${200 + lane * 140 + i * 90}ms` }}>{t}</span>
                  ))}
                </div>
              </div>
            ))}
            <div className="rmd-now" aria-hidden />
            <figcaption><span><i className="epic" />Epic</span><span><i className="enabler" />Enabler</span><span><i className="fc" />Forecast</span><span><i className="rel" />Release</span></figcaption>
          </figure>
        </div>
      </header>

      <section style={{ paddingTop: 80 }}>
        <div className="mp-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))" }}>
          {HORIZONS.map(([tag, h, p, bg], i) => (
            <article key={tag} className="mp-card rise-in" style={{ background: bg, animationDelay: `${i * 90}ms` }}>
              <div className="top"><span>{tag}</span></div>
              <h2>{h}</h2>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="faq-block">
        <h2>Roadmap questions, answered</h2>
        {ROADMAP_FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
        <p className="faq-more">Pair the roadmap with the <Link href="/insights">OKR dashboard</Link>: epics link to the objective they serve, so unfunded work shows. Or read <Link href="/guides/okrs-and-kpis-in-safe">OKRs and KPIs in SAFe</Link>.</p>
      </section>
    </ModulePage>
  );
}
