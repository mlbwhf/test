"use client";

// Implementing SAFe lesson 13, Identifying KPIs: a KPI scorecard the group builds live.
//   Step 1  pick the provided KPIs that apply (by operational value stream type),
//   Step 2  add the ones still needed, then shape each into a full KPI statement: measure,
//           target, data source, frequency, owner, leading or lagging, and the area it covers,
//   Step 3  ask an LLM for feedback with a prompt assembled from the scorecard.
// The scorecard checks itself as it fills: four to seven KPIs (SAFe's guidance for a value
// stream), a balance of leading and lagging indicators, coverage of customer behavior, flow,
// quality and risk, and SMART for each KPI. A guide (what KPIs are and are not, their types,
// uses and risks) and the references sit underneath.
// State: ctx (the solution), kpis (the scorecard), one per group.

import { useState } from "react";
import type { BoardProps } from "@/components/exercise-boards";

interface Kpi { n: string; from: string; ll?: "Leading" | "Lagging" | ""; area?: string; measure?: string; target?: string; source?: string; freq?: string; owner?: string }
type Group = [string, string, string[]];
interface Ref { t: string; by: string; url?: string }

const TYPE_COL = ["#2f7d84", "#e0683a", "#4f9a63", "#c9452f"];
const AREAS: [string, string, string][] = [
  ["customer", "Customer behavior", "#2f7d84"],
  ["flow", "Flow", "#3f6fd8"],
  ["quality", "Quality", "#4f9a63"],
  ["risk", "Risk", "#c9452f"],
  ["financial", "Financial", "#e0a12a"],
];
const ELEMENTS: [keyof Kpi, string, string][] = [
  ["measure", "Measure", "What exactly is counted, and how"],
  ["target", "Target", "The number to reach, and by when"],
  ["source", "Data source", "Where the number comes from"],
  ["freq", "Frequency", "How often it is reported"],
  ["owner", "Owner", "Who reports progress"],
];
const hasNum = (s?: string) => /\d/.test(s ?? "");
const timeBound = (k: Kpi) => /\b(by|within|per|each|every|month|quarter|q[1-4]|week|year|pi|day|daily|weekly|monthly)\b/i.test(`${k.target ?? ""} ${k.freq ?? ""}`);
const smart = (k: Kpi): [string, boolean, string][] => [
  ["S", !!k.measure?.trim(), "Specific: the measure says exactly what is counted"],
  ["M", hasNum(k.target), "Measurable: the target is a number"],
  ["A", !!k.owner?.trim(), "Attainable: someone owns it and can move it"],
  ["R", !!k.area, "Relevant: tied to an area the business cares about"],
  ["T", timeBound(k), "Time-bound: a date or a reporting rhythm"],
];

export function KpiBoard({ config, st, op, readOnly }: BoardProps) {
  const groups = (Array.isArray(config.groups) ? config.groups : []) as Group[];
  const refs = (Array.isArray(config.refs) ? config.refs : []) as Ref[];
  const ctxLabel = typeof config.ctxLabel === "string" ? config.ctxLabel : "The solution you identified in Lesson 2";
  const ctxHint = typeof config.ctxHint === "string" ? config.ctxHint : "describe the solution you identified in Lesson 2";
  const kpis = (Array.isArray(st.kpis) ? st.kpis : []) as Kpi[];
  const ctx = typeof st.ctx === "string" ? st.ctx : "";
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [guide, setGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  const [own, setOwn] = useState("");
  const setK = (v: Kpi[]) => !readOnly && op({ key: "kpis", op: "set", value: v });
  const has = (n: string) => kpis.some((k) => k.n === n);
  const toggle = (n: string, from: string) => setK(has(n) ? kpis.filter((k) => k.n !== n) : [...kpis, { n, from, measure: n }]);
  const patch = (i: number, p: Partial<Kpi>) => setK(kpis.map((k, j) => (j === i ? { ...k, ...p } : k)));
  const addOwn = () => {
    const n = own.trim();
    if (!n || has(n)) return;
    setK([...kpis, { n, from: "Your own" }]);
    setOwn("");
    setOpen(kpis.length);
  };

  // The scorecard's health.
  const count = kpis.length;
  const lead = kpis.filter((k) => k.ll === "Leading").length;
  const lag = kpis.filter((k) => k.ll === "Lagging").length;
  const covered = new Set(kpis.map((k) => k.area).filter(Boolean));
  const missing = AREAS.slice(0, 4).filter(([a]) => !covered.has(a));
  const full = (k: Kpi) => ELEMENTS.filter(([f]) => String(k[f] ?? "").trim()).length;
  const countNote = !count ? "Pick the KPIs that apply" : count < 4 ? `${count} KPI${count === 1 ? "" : "s"}: SAFe suggests four to seven per value stream` : count > 7 ? `${count} KPIs: too many distract. Keep the four to seven that matter most` : `${count} KPIs: a focused set`;

  const prompt =
    `I work on this solution: ${ctx || `[${ctxHint}]`}.\n` +
    `These are the KPIs we would use to measure and evaluate its performance:\n` +
    (kpis.length
      ? kpis.map((k, i) => `${i + 1}. ${k.n}${k.ll ? ` (${k.ll.toLowerCase()})` : ""}${k.target ? `, target: ${k.target}` : ""}${k.source ? `, from ${k.source}` : ""}${k.freq ? `, reported ${k.freq}` : ""}${k.owner ? `, owner: ${k.owner}` : ""}`).join("\n")
      : "[your KPIs]") +
    `\n\nGive me feedback on these KPIs:\n- Are these KPIs leading or lagging indicators?\n- What assumptions are these KPIs testing?\n- What areas might we be missing (customer behavior, flow, quality, risk)?`;
  const copy = () => {
    navigator.clipboard
      ?.writeText(prompt)
      .then(() => (setCopied(true), window.setTimeout(() => setCopied(false), 1600)))
      .catch(() => undefined);
  };

  return (
    <div className="kpi">
      <section className="kpi-hero">
        <div className="kpi-hero-l">
          <span className="kpi-k">KPI SCORECARD</span>
          <h3>How will you know the solution is performing?</h3>
          <label className="kpi-ctx">
            <span>{ctxLabel}</span>
            <input key={`ctx|${ctx}`} defaultValue={ctx} disabled={readOnly} placeholder="For example: the consumer loan web application" onBlur={(e) => e.target.value !== ctx && op({ key: "ctx", op: "set", value: e.target.value })} />
          </label>
        </div>
        <div className="kpi-health" aria-label="Scorecard health">
          <div className="kpi-gauge" style={{ ["--n" as string]: Math.min(count, 8) / 8, ["--c" as string]: count >= 4 && count <= 7 ? "#5fd08a" : "#ffb627" }}>
            <b>{count}</b>
            <span>KPIs</span>
          </div>
          <div className="kpi-health-r">
            <span className="kpi-note">{countNote}</span>
            <div className="kpi-ll" title="Leading indicators predict; lagging indicators confirm">
              <i className="lead" style={{ flexGrow: lead || 0.001 }}>{lead ? `${lead} leading` : ""}</i>
              <i className="lag" style={{ flexGrow: lag || 0.001 }}>{lag ? `${lag} lagging` : ""}</i>
              {!lead && !lag ? <em>Tag each KPI leading or lagging</em> : null}
            </div>
            <div className="kpi-areas">
              {AREAS.slice(0, 4).map(([a, l, c]) => (
                <span key={a} className={covered.has(a) ? "on" : ""} style={{ ["--a" as string]: c }}>
                  {covered.has(a) ? "✓" : "○"} {l}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="kpi-step">
        <div className="kpi-h">
          <span className="kpi-n">1</span>
          <b>Pick the provided KPIs that apply</b>
          <span>Example KPIs by operational value stream type. Pick from any type.</span>
        </div>
        <div className="kpi-tabs" role="tablist">
          {groups.map(([name, ex], i) => {
            const n = groups[i]![2].filter(has).length;
            return (
              <button key={name} role="tab" aria-selected={tab === i} className={tab === i ? "on" : ""} style={{ ["--t" as string]: TYPE_COL[i % 4] }} onClick={() => setTab(i)}>
                <b>{name}</b>
                <small>{ex.replace(/[()]/g, "")}</small>
                {n ? <i>{n}</i> : null}
              </button>
            );
          })}
        </div>
        {groups[tab] ? (
          <div className="kpi-chips" style={{ ["--t" as string]: TYPE_COL[tab % 4] }}>
            {groups[tab]![2].map((n) => (
              <button key={n} disabled={readOnly} aria-pressed={has(n)} className={has(n) ? "on" : ""} onClick={() => toggle(n, groups[tab]![0])}>
                {has(n) ? "✓ " : "+ "}
                {n}
              </button>
            ))}
          </div>
        ) : null}
        <div className="kpi-own">
          <span className="kpi-n small">2</span>
          <input value={own} disabled={readOnly} onChange={(e) => setOwn(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addOwn()} placeholder="Step 2 · an additional KPI you would need, press Enter" aria-label="An additional KPI" />
          <button className="kpi-btn" disabled={readOnly || !own.trim()} onClick={addOwn}>
            Add
          </button>
        </div>
      </section>

      <section className="kpi-step">
        <div className="kpi-h">
          <span className="kpi-n">2</span>
          <b>Shape each KPI into a full statement</b>
          <span>A good KPI has a measure, a target, a data source, a reporting frequency and an owner. Open a card to complete it.</span>
        </div>
        {!kpis.length ? <p className="kpi-empty">Your scorecard is empty. Pick KPIs above or add your own.</p> : null}
        <div className="kpi-cards">
          {kpis.map((k, i) => {
            const f = full(k);
            const area = AREAS.find(([a]) => a === k.area);
            return (
              <article key={k.n} className={`kpi-card${open === i ? " open" : ""}`} style={{ ["--a" as string]: area?.[2] ?? "#14123a" }}>
                <header>
                  <button className="kpi-card-t" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                    <span className="kpi-ring" style={{ ["--p" as string]: f / 5 }}>
                      <b>{f}/5</b>
                    </span>
                    <span className="kpi-card-n">
                      <b>{k.n}</b>
                      <small>{k.from}{k.target ? ` · ${k.target}` : ""}</small>
                    </span>
                  </button>
                  <div className="kpi-smart" aria-label="SMART">
                    {smart(k).map(([l, ok, tip]) => (
                      <i key={l} className={ok ? "ok" : ""} title={tip}>
                        {l}
                      </i>
                    ))}
                  </div>
                </header>
                <div className="kpi-tags">
                  <div className="kpi-seg" role="group" aria-label="Leading or lagging">
                    {(["Leading", "Lagging"] as const).map((x) => (
                      <button key={x} disabled={readOnly} aria-pressed={k.ll === x} className={k.ll === x ? `on ${x.toLowerCase()}` : ""} onClick={() => patch(i, { ll: k.ll === x ? "" : x })}>
                        {x}
                      </button>
                    ))}
                  </div>
                  <select value={k.area ?? ""} disabled={readOnly} onChange={(e) => patch(i, { area: e.target.value })} aria-label="Area it covers">
                    <option value="">Area it covers…</option>
                    {AREAS.map(([a, l]) => (
                      <option key={a} value={a}>
                        {l}
                      </option>
                    ))}
                  </select>
                  {!readOnly ? (
                    <button className="kpi-x" onClick={() => setK(kpis.filter((_, j) => j !== i))} aria-label={`Remove ${k.n}`}>
                      ✕
                    </button>
                  ) : null}
                </div>
                {open === i ? (
                  <div className="kpi-els">
                    {ELEMENTS.map(([fk, l, ph]) => (
                      <label key={fk}>
                        <span>{l}</span>
                        <input key={`${fk}|${String(k[fk] ?? "")}`} defaultValue={String(k[fk] ?? "")} disabled={readOnly} placeholder={ph} onBlur={(e) => e.target.value !== (k[fk] ?? "") && patch(i, { [fk]: e.target.value })} />
                      </label>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
        {missing.length && kpis.length ? <p className="kpi-gap">Not covered yet: {missing.map(([, l]) => l).join(", ")}. Is that a gap?</p> : null}
      </section>

      <section className="kpi-step dark">
        <div className="kpi-h">
          <span className="kpi-n">3</span>
          <b>Get feedback from an LLM</b>
          <span>The prompt below is built from your scorecard. Copy it into the LLM tool of your choice.</span>
        </div>
        <pre className="kpi-prompt">{prompt}</pre>
        <button className="kpi-btn amber" onClick={copy}>
          {copied ? "Copied" : "Copy the prompt"}
        </button>
      </section>

      <section className="kpi-guide">
        <button className="kpi-link" aria-expanded={guide} onClick={() => setGuide((g) => !g)}>
          {guide ? "▾" : "▸"} KPI guide: what KPIs are and are not, their types, uses and risks, and the references
        </button>
        {guide ? (
          <div className="kpi-guide-b">
            <div className="kpi-isnot">
              <div>
                <b>KPIs are</b>
                <ul>
                  <li>Significant measures of performance and progress</li>
                  <li>Tied to business goals</li>
                  <li>Understood across departments and by stakeholders</li>
                  <li>A small set of actionable benchmarks</li>
                </ul>
              </div>
              <div>
                <b>KPIs are not</b>
                <ul>
                  <li>Detailed or complex metrics</li>
                  <li>Disconnected from business priorities</li>
                  <li>Hard for other departments to understand</li>
                  <li>Overwhelming, abstract or vague</li>
                </ul>
              </div>
            </div>
            <div className="kpi-types">
              {[
                ["Leading", "Predicts outcomes: an early signal you can still act on.", "Trial sign-ups, pipeline, engagement"],
                ["Lagging", "Confirms outcomes after the fact.", "Revenue, retention, NPS"],
                ["Strategic", "Long-term direction, tied to Strategic Themes.", "Market share"],
                ["Operational", "Day-to-day performance and flow.", "Flow time, tickets resolved"],
                ["Quantitative", "A number.", "Cost per ticket"],
                ["Qualitative", "A judgement or perception, made measurable.", "Customer experience score"],
              ].map(([t, d, e]) => (
                <div key={t}>
                  <b>{t}</b>
                  <span>{d}</span>
                  <small>e.g. {e}</small>
                </div>
              ))}
            </div>
            <div className="kpi-isnot risks">
              <div>
                <b>Use them to</b>
                <ul>
                  <li>Measure performance</li>
                  <li>Align strategy with action</li>
                  <li>Support decisions</li>
                  <li>Spot opportunities early</li>
                </ul>
              </div>
              <div>
                <b>Watch for</b>
                <ul>
                  <li>Too many indicators: distraction</li>
                  <li>The wrong indicator: misunderstanding</li>
                  <li>Gaming the number: “when a measure becomes a target, it ceases to be a good measure” (Goodhart’s law)</li>
                  <li>Only what is easy to count: the non-measurable gets lost</li>
                </ul>
              </div>
            </div>
            {refs.length ? (
              <ol className="kpi-refs">
                {refs.map((r, i) => (
                  <li key={i}>
                    {r.url ? (
                      <a href={r.url} target="_blank" rel="noopener noreferrer">
                        {r.t}
                      </a>
                    ) : (
                      <b>{r.t}</b>
                    )}
                    <span> · {r.by}</span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
