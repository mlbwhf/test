"use client";

// The Value Maximization Worksheet as a board: frame the pass, then one move at a time (Inventory,
// Activate, Optimize, Centralize) in its own colour, then the play. Everything is saved for the
// group as it is typed. The Harbor Mobile pass from the course loads on request.

import { useEffect, useState } from "react";
import { VALUE_MAX_EXAMPLE } from "@trainyard/core";

type St = Record<string, unknown>;
type Op = (change: { key: string; op: "set"; value: unknown }) => void;
const str = (v: unknown) => (typeof v === "string" ? v : "");

const MOVES = [
  { k: "inventory", n: "01", name: "Inventory", title: "Know what you already have", c: "#288C89", guide: "Take an afternoon, not a quarter. Walk the five asset categories and, for each, note what you have, what's underused or costly, and who owns it. The output is a one-page inventory." },
  { k: "activate", n: "02", name: "Activate", title: "Switch on what you already pay for", c: "#7B41FF", guide: "Turn on latent or newly-shipped capabilities instead of buying or building. Pick the one feature with the biggest impact — and aim to redesign the workflow, not just speed it up." },
  { k: "optimize", n: "03", name: "Optimize", title: "Get more value, more reliably", c: "#B77231", guide: "Two dials: efficiency (more value per dollar) and quality (more trustworthy output). Tune both — and measure three things together, never cost alone." },
  { k: "centralize", n: "04", name: "Centralize", title: "Make one win everyone's win", c: "#027FC3", guide: "Capture what works as a shared, governed asset so the next team starts at 80%. Keep it lightweight — sharing must stay faster than rebuilding." },
  { k: "play", n: "✓", name: "Your play", title: "Capture it", c: "#16201F", guide: "One team learns it once; the whole organization reuses it. Capture this pass as a play you can run again." },
] as const;
const ASSETS: [string, string, string][] = [["models", "Models", "Approved & available models / endpoints"], ["data", "Data", "What's clean, governed, accessible"], ["infra", "Infrastructure", "Cloud, GPUs, APIs"], ["exp", "Expertise", "Who knows AI, data, integration"], ["gov", "Governance", "The rules and constraints"]];
const KEYS: Record<string, string[]> = {
  inventory: [...ASSETS.flatMap(([a]) => [`au-${a}-have`, `au-${a}-gap`, `au-${a}-own`]), "au-idle", "au-summary"],
  activate: ["ac-tool", "ac-bvw", "ac-feature", "ac-redesign", "ac-redesign-note", "ac-cadence"],
  optimize: ["op-eff-rightsize", "op-eff-prompts", "op-eff-cache", "op-eff-auto", "op-eff-note", "op-q-eval", "op-q-guard", "op-q-threshold", "op-q-consistent", "op-q-note", ...[1, 2, 3].flatMap((i) => [`op-m${i}-before`, `op-m${i}-after`, `op-m${i}-how`])],
  centralize: ["ce-type", "ce-home", "ce-desc", "ce-note", "ce-social"],
  play: ["pl-summary", "pl-status", "pl-review"],
};

function Text({ k, st, op, readOnly, rows = 2, hint, label, single }: { k: string; st: St; op: Op; readOnly: boolean; rows?: number; hint?: string; label: string; single?: boolean }) {
  const saved = str(st[k]);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  const done = () => v !== saved && op({ key: k, op: "set", value: v.trim() || null });
  return single ? <input className="vm-in" value={v} placeholder={hint} aria-label={label} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={done} />
    : <textarea className="vm-in" rows={rows} value={v} placeholder={hint} aria-label={label} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={done} />;
}
function Pick({ k, st, op, readOnly, options, label }: { k: string; st: St; op: Op; readOnly: boolean; options: string[]; label: string }) {
  return <div className="vm-pick" role="radiogroup" aria-label={label}>{options.map((o) => (<button key={o} role="radio" aria-checked={str(st[k]) === o} disabled={readOnly} onClick={() => op({ key: k, op: "set", value: str(st[k]) === o ? null : o })}>{o}</button>))}</div>;
}
function Check({ k, st, op, readOnly, b, rest }: { k: string; st: St; op: Op; readOnly: boolean; b: string; rest: string }) {
  const on = st[k] === true;
  return <button className={`vm-check${on ? " on" : ""}`} role="checkbox" aria-checked={on} disabled={readOnly} onClick={() => op({ key: k, op: "set", value: on ? null : true })}><i>{on ? "✓" : ""}</i><span><b>{b}</b> — {rest}</span></button>;
}
function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return <div className="vm-f"><b>{label}</b>{hint ? <small>{hint}</small> : null}{children}</div>;
}

export function ValueMaxBoard({ config, st, op, readOnly }: { config: Record<string, unknown>; st: St; op: Op; readOnly: boolean }) {
  const [at, setAt] = useState<string>("frame");
  const filled = (k: string) => (KEYS[k] ?? []).filter((x) => st[x] === true || str(st[x])).length;
  const empty = !Object.keys(VALUE_MAX_EXAMPLE).some((k) => st[k] === true || str(st[k]));
  const load = () => Object.entries(VALUE_MAX_EXAMPLE).forEach(([key, value]) => op({ key, op: "set", value }));
  const p = { st, op, readOnly };
  const move = MOVES.find((m) => m.k === at);
  const i = MOVES.findIndex((m) => m.k === at);
  return (
    <div className="ex-board po vm">
      {str(config.prompt) ? <div className="ex-intro">{str(config.prompt)}</div> : null}
      <nav className="vm-rail" aria-label="The four moves">
        <button className={at === "frame" ? "on" : ""} style={{ ["--c" as string]: "#16201F" }} onClick={() => setAt("frame")}><i>⌂</i><span><b>Frame the pass</b><small>{str(st.wf) ? "Set" : "Before you start"}</small></span></button>
        {MOVES.map((m) => {
          const n = filled(m.k), all = KEYS[m.k]!.length;
          return (
            <button key={m.k} className={`${at === m.k ? "on" : ""}${n ? " some" : ""}`} style={{ ["--c" as string]: m.c, ["--p" as string]: n / all }} onClick={() => setAt(m.k)}>
              <i>{n === all ? "✓" : m.n}</i><span><b>{m.name}</b><small>{n ? `${n} of ${all}` : "Not started"}</small></span>
            </button>
          );
        })}
      </nav>
      {!readOnly && empty ? <button className="po-btn plain" style={{ justifySelf: "start" }} onClick={load}>Load the Harbor Mobile example</button> : null}

      {at === "frame" ? (
        <section className="vm-card" style={{ ["--c" as string]: "#16201F" }} key="frame">
          <header className="vm-band"><span className="vm-num">⌂</span><div><small>Before you start</small><h3>Frame the pass</h3><p>Carry one real workflow through all four moves — Inventory → Activate → Optimize → Centralize — and you&apos;ll leave with a concrete play you can run and reuse.</p></div></header>
          <div className="vm-body">
            <F label="Workflow or use case you're maximizing" hint="The one workflow you'll carry through all four moves. Pick something real and common for your team."><Text k="wf" {...p} single label="Workflow" hint="e.g., Customer-feedback analysis — turning reviews, surveys & tickets into ranked themes" /></F>
            <F label="The business problem today" hint="What's slow, costly, inconsistent, or breaking right now?"><Text k="problem" {...p} label="Business problem" hint="e.g., Analysts hand-read thousands of comments each cycle; it's slow, themes vary by reader, and the backlog only grows." /></F>
            <div className="vm-two">
              <F label="Success metric for this pass" hint="How you'll measure value unlocked."><Text k="metric" {...p} single label="Success metric" hint="e.g., Cost per 1,000 comments + cycle time + theme accuracy" /></F>
              <F label="Level you're working at" hint="Bring value at the level you influence."><Pick k="va-level" {...p} label="Level" options={["Individual", "Team", "Department", "Organization"]} /></F>
            </div>
          </div>
        </section>
      ) : move ? (
        <section className="vm-card" style={{ ["--c" as string]: move.c }} key={move.k}>
          <header className="vm-band"><span className="vm-num">{move.n}</span><div><small>{move.k === "play" ? "Capture it" : `Move ${i + 1} of 4`}</small><h3>{move.k === "play" ? move.name : `${move.name} — ${move.title}`}</h3><p>{move.guide}</p></div></header>
          <div className="vm-body">
            {move.k === "inventory" ? (
              <>
                <F label="Asset inventory" hint="Fill what you can — repeat the inventory each cycle to go deeper. Look in license & admin consoles, the data catalog, and cloud billing.">
                  <div className="vm-assets">
                    <div className="vm-ahead"><span>Category</span><span>What we already have</span><span>Underused · costly · unshared</span><span>Owner &amp; rules</span></div>
                    {ASSETS.map(([a, name, hint]) => (
                      <div key={a} className="vm-arow"><b>{name}</b><Text k={`au-${a}-have`} {...p} label={`${name}: what we already have`} hint={hint} /><Text k={`au-${a}-gap`} {...p} label={`${name}: underused, costly or unshared`} /><Text k={`au-${a}-own`} {...p} label={`${name}: owner and rules`} /></div>
                    ))}
                  </div>
                </F>
                <F label="Idle licenses & unused capabilities you surfaced" hint="Seats paid for but unused, features never switched on, duplicate tools, runaway spend — name them with their cost if you can."><Text k="au-idle" {...p} label="Idle licenses and unused capabilities" hint="e.g., LLM licenses no one switched on; feedback already centralized in the warehouse but unused for analysis." /></F>
                <div className="vm-out"><span>Output</span><F label="One-line inventory summary"><Text k="au-summary" {...p} label="Inventory summary" hint="The hidden value, in one sentence — the input to every move that follows." /></F></div>
              </>
            ) : move.k === "activate" ? (
              <>
                <div className="vm-two">
                  <F label="Which tool"><Text k="ac-tool" {...p} single label="Tool" hint="A tool from your inventory" /></F>
                  <F label="Build-vs-Wait status" hint="When is the capability available?"><Pick k="ac-bvw" {...p} label="Build-vs-Wait status" options={["Available now → use it", "~3 months out → POC", "6–12 months → wait for it", "Not on roadmap → ask first, build only if critical"]} /></F>
                </div>
                <F label="The ONE hidden / new feature to switch on" hint="The highest-impact capability you're paying for but haven't tried."><Text k="ac-feature" {...p} label="Feature to switch on" hint="e.g., Switch on built-in theme-clustering + summarization — 5,000 verbatims become ranked themes with sentiment in minutes." /></F>
                <F label="Does this redesign the workflow, or just speed it up?" hint="The real win is redesign. Push past “the same steps, faster.”">
                  <div className="vm-choice" role="radiogroup" aria-label="Redesign or just faster">
                    {([["Redesigns the workflow", "changes the steps/decisions"], ["Just faster", "same steps (keep looking)"]] as const).map(([v, d]) => (<button key={v} role="radio" aria-checked={str(st["ac-redesign"]) === v} disabled={readOnly} className={v === "Just faster" ? "warn" : ""} onClick={() => op({ key: "ac-redesign", op: "set", value: str(st["ac-redesign"]) === v ? null : v })}><b>{v}</b><small>{d}</small></button>))}
                  </div>
                  <Text k="ac-redesign-note" {...p} rows={3} label="How the workflow changes" hint="How does the workflow change? e.g., analysts stop reading every comment and start deciding what to do about it." />
                </F>
                <F label="Feature-hunt cadence you'll commit to" hint="AI capabilities compound — schedule a recurring hunt so you stay ahead."><Text k="ac-cadence" {...p} single label="Feature-hunt cadence" hint="e.g., 30 min, first Monday each month; track release notes + vendor blogs" /></F>
              </>
            ) : move.k === "optimize" ? (
              <>
                <div className="vm-two">
                  <F label="Dial 1 · Efficiency levers">
                    <Check k="op-eff-rightsize" {...p} b="Right-size the model" rest="cheap for bulk, premium for hard reasoning" />
                    <Check k="op-eff-prompts" {...p} b="Tighten prompts & context" rest="send only what the task needs" />
                    <Check k="op-eff-cache" {...p} b="Cache & retrieve" rest="stop re-paying for the same answer" />
                    <Check k="op-eff-auto" {...p} b="Automate the workflow" rest="redesign the flow, not one step" />
                    <Text k="op-eff-note" {...p} rows={3} label="How you'll apply the efficiency levers" hint="How you'll apply them — e.g., bulk cluster + sentiment on a low-cost model; premium only for priority themes." />
                  </F>
                  <F label="Dial 2 · Quality & trust">
                    <Check k="op-q-eval" {...p} b="Evaluate, don't assume" rest="spot-check vs a known-good sample" />
                    <Check k="op-q-guard" {...p} b="Reduce rework & errors" rest="guardrails before a human sees it" />
                    <Check k="op-q-threshold" {...p} b="Human-review thresholds" rest="route high-stakes / low-confidence to a person" />
                    <Check k="op-q-consistent" {...p} b="Build for consistency" rest="same input, same quality" />
                    <Text k="op-q-note" {...p} rows={3} label="Your quality checks" hint="Your quality checks — remember: the most expensive output is the wrong one." />
                  </F>
                </div>
                <F label="Measure what matters — three together, never cost alone">
                  <div className="vm-assets three">
                    <div className="vm-ahead"><span>Metric</span><span>Before</span><span>After (target)</span><span>How you&apos;ll measure</span></div>
                    {([["Cost per outcome", "not cost per call"], ["Quality / accuracy", "is it right?"], ["Time saved / throughput", "how much, how fast"]] as const).map(([m, sub], n) => (
                      <div key={m} className="vm-arow"><b>{m}<small>{sub}</small></b><Text k={`op-m${n + 1}-before`} {...p} label={`${m}: before`} /><Text k={`op-m${n + 1}-after`} {...p} label={`${m}: after`} /><Text k={`op-m${n + 1}-how`} {...p} label={`${m}: how you'll measure`} /></div>
                    ))}
                  </div>
                </F>
              </>
            ) : move.k === "centralize" ? (
              <>
                <div className="vm-two">
                  <F label="The reusable asset you'll publish"><Pick k="ce-type" {...p} label="Reusable asset" options={["Prompt", "Agent / assistant", "Template / playbook", "Standard taxonomy", "Other"]} /></F>
                  <F label="Where it lives + owner" hint="One home, one named owner — not a review board."><Text k="ce-home" {...p} single label="Where it lives and owner" hint="e.g., Shared prompt library · owned by [name]" /></F>
                </div>
                <F label="Describe the asset"><Text k="ce-desc" {...p} label="Describe the asset" hint="e.g., The winning feedback-analysis prompt + agent, plus a standard theme taxonomy everyone uses." /></F>
                <F label="The “what it does / when to use it” note" hint="The short note that lets another team start at 80% instead of zero."><Text k="ce-note" {...p} label="What it does and when to use it" hint="One or two lines: what it does, and when to reach for it." /></F>
                <F label="How you'll socialize the win — in business terms" hint="Time saved · cost down · risk reduced. Reuse spreads by pull, not mandate."><Text k="ce-social" {...p} label="How you'll socialize the win" hint="The one-line value story leadership will hear." /></F>
              </>
            ) : (
              <>
                <F label="Your play, in one paragraph"><Text k="pl-summary" {...p} rows={7} label="Your play" hint="The workflow, the four moves you made, and the value unlocked." /></F>
                <div className="vm-two">
                  <F label="Status"><Pick k="pl-status" {...p} label="Status" options={["Draft", "In progress", "Captured & shared"]} /></F>
                  <F label="Next review date" hint="Keep it living — revisit and update."><Text k="pl-review" {...p} single label="Next review date" hint="e.g., first Monday of next quarter" /></F>
                </div>
              </>
            )}
            <div className="po-acts-row">
              <button className="po-btn plain" onClick={() => setAt(i <= 0 ? "frame" : MOVES[i - 1]!.k)}>← {i <= 0 ? "Frame the pass" : MOVES[i - 1]!.name}</button>
              {i < MOVES.length - 1 ? <button className="po-btn" onClick={() => setAt(MOVES[i + 1]!.k)}>{MOVES[i + 1]!.name} →</button> : null}
            </div>
          </div>
        </section>
      ) : null}
      {at === "frame" ? <div className="po-acts-row"><span /><button className="po-btn" onClick={() => setAt("inventory")}>Inventory →</button></div> : null}
      <p className="po-note" style={{ margin: 0 }}>Value Maximization Worksheet · Inventory → Activate → Optimize → Centralize. Success metric: how much value you unlock from what already exists.</p>
    </div>
  );
}
