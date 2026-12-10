"use client";
// Where a class activity works on a workflow, the workflow is drawn, not just written about.
// WorkflowStudio: the learner's own workflow as a line of steps (today), the pain points and AI
// enhancements marked on it, the same line with AI, the time it saves, the first move and a brief.
// Each step of the activity's walk turns on the next layer. AgentFlow: the agent the class builds
// in Flowise, its parts lighting up as the walk reaches them.
import { useState } from "react";
import { scenarioTemplate, type ScenarioTemplate, type StateOp } from "@trainyard/core";

type St = Record<string, unknown>;
type WfStep = { id: string; t: string; min?: number; pain?: boolean; ai?: boolean; how?: string; amin?: number; first?: boolean };
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

const STAGE = [
  "Add each step of the workflow as you map it, with roughly how many minutes it takes.",
  "Tap 🔥 on the steps that hurt: slow, repetitive, error-prone.",
  "Tap ✨ on the steps the AI enhancement changes, and say how.",
  "The workflow with AI: set the new minutes for each ✨ step.",
  "Star ⭐ the one step you will try first.",
  "Your brief, drawn from your map. Copy it into your Business Brief.",
];

function Num({ value, onSave, label, disabled }: { value: number; onSave: (v: number) => void; label: string; disabled?: boolean }) {
  const [v, setV] = useState(value ? String(value) : "");
  return <input className="wf-min" inputMode="numeric" aria-label={label} placeholder="min" value={v} disabled={disabled} onChange={(e) => setV(e.target.value.replace(/[^\d]/g, "").slice(0, 4))} onBlur={() => +v !== value && onSave(+v || 0)} />;
}
function Txt({ value, onSave, label, placeholder, disabled }: { value: string; onSave: (v: string) => void; label: string; placeholder: string; disabled?: boolean }) {
  const [v, setV] = useState(value);
  return <textarea className="wf-txt" rows={1} aria-label={label} placeholder={placeholder} value={v} disabled={disabled} onChange={(e) => setV(e.target.value.replace(/\n/g, " "))} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), e.currentTarget.blur())} onBlur={() => v.trim() !== value && onSave(v.trim())} />;
}

/** Puts a scenario template's starter workflow on the map, in place of what is there. */
function loadSteps(op: (o: StateOp) => void, have: WfStep[], t: ScenarioTemplate) {
  have.forEach((x) => op({ key: "wf:steps", op: "remove", id: x.id }));
  t.workflow.forEach((w) => op({ key: "wf:steps", op: "push", value: { t: w.t, min: w.min, ...(w.pain ? { pain: true } : {}), ...(w.ai ? { ai: true } : {}), ...(w.how ? { how: w.how } : {}) } }));
}

export function WorkflowStudio({ k, st, op, readOnly, stage }: { k: string; st: St; op: (o: StateOp) => void; readOnly?: boolean; stage: number }) {
  const steps = (Array.isArray(st[k]) ? (st[k] as WfStep[]) : []);
  const [draft, setDraft] = useState(""), [copied, setCopied] = useState(false);
  const up = (id: string, value: Partial<WfStep>) => op({ key: k, op: "update", id, value });
  const add = () => { const t = draft.trim(); if (!t) return; op({ key: k, op: "push", value: { t } }); setDraft(""); };
  const before = steps.reduce((a, s) => a + n(s.min), 0);
  const after = steps.reduce((a, s) => a + (s.ai ? (s.amin !== undefined ? n(s.amin) : n(s.min)) : n(s.min)), 0);
  const saved = Math.max(0, before - after), pct = before ? Math.round((saved / before) * 100) : 0;
  const pains = steps.filter((s) => s.pain), ais = steps.filter((s) => s.ai), first = steps.find((s) => s.first);
  const brief = [
    `The Problem: ${pains.length ? pains.map((s) => `${s.t}${s.min ? ` (${s.min} min)` : ""}`).join("; ") : "…"}${before ? `. Today the whole workflow takes about ${before} minutes.` : ""}`,
    `The Solution: ${ais.length ? ais.map((s) => `${s.t}${s.how ? `: ${s.how}` : ""}`).join("; ") : "…"}`,
    `The Impact: ${saved ? `about ${saved} minutes saved each time (${pct}%).` : "…"}`,
    first ? `First move: ${first.t}${first.how ? `, ${first.how}` : ""}.` : "",
  ].filter(Boolean).join("\n");
  const copy = () => navigator.clipboard.writeText(brief).then(() => (setCopied(true), window.setTimeout(() => setCopied(false), 1800))).catch(() => undefined);

  const lane = (withAi: boolean) => (
    <ol className={`wf-lane${withAi ? " ai" : ""}`}>
      {steps.map((s, i) => {
        const boosted = withAi && s.ai;
        return (
          <li key={s.id} className={`wf-node${s.pain ? " pain" : ""}${boosted ? " boost" : ""}${withAi && !s.ai ? " dim" : ""}${s.first && stage >= 4 ? " first" : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
            <span className="wf-no">{boosted ? "✨" : i + 1}</span>
            <div className="wf-body">
              {withAi ? <b>{s.t}</b> : <Txt value={s.t} label={`Step ${i + 1}`} placeholder="Step" disabled={readOnly} onSave={(t) => (t ? up(s.id, { t }) : op({ key: k, op: "remove", id: s.id }))} />}
              {boosted ? <Txt value={s.how ?? ""} label={`How AI helps with ${s.t}`} placeholder="How AI helps…" disabled={readOnly} onSave={(how) => up(s.id, { how })} /> : null}
              <div className="wf-meta">
                {withAi ? (boosted ? <><s>{n(s.min) || "?"}</s>→<Num value={n(s.amin)} label={`Minutes with AI for ${s.t}`} disabled={readOnly} onSave={(amin) => up(s.id, { amin })} />min</> : <span>{n(s.min) ? `${s.min} min` : ""}{s.pain ? " · still painful" : ""}</span>)
                  : <><Num value={n(s.min)} label={`Minutes for ${s.t}`} disabled={readOnly} onSave={(min) => up(s.id, { min })} />min</>}
                {!withAi && stage >= 1 ? <button className={`wf-tog${s.pain ? " on" : ""}`} disabled={readOnly} aria-pressed={!!s.pain} title="Pain point" onClick={() => up(s.id, { pain: !s.pain })}>🔥</button> : null}
                {!withAi && stage >= 2 ? <button className={`wf-tog${s.ai ? " on" : ""}`} disabled={readOnly} aria-pressed={!!s.ai} title="AI enhancement" onClick={() => up(s.id, { ai: !s.ai })}>✨</button> : null}
                {stage >= 4 && s.ai && (withAi || stage < 3) ? <button className={`wf-tog${s.first ? " on" : ""}`} disabled={readOnly} aria-pressed={!!s.first} title="First move" onClick={() => { steps.forEach((x) => x.first && x.id !== s.id && up(x.id, { first: false })); up(s.id, { first: !s.first }); }}>⭐</button> : null}
              </div>
            </div>
          </li>
        );
      })}
      {!withAi && !readOnly ? (
        <li className="wf-node add">
          <input className="wf-txt" value={draft} aria-label="Add a step" placeholder={steps.length ? "+ next step, Enter" : "+ first step, Enter"} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} onBlur={add} />
        </li>
      ) : null}
    </ol>
  );

  return (
    <section className="wf-studio" aria-label="Your workflow">
      <header>
        <span className="ex-mono">Your workflow · {stage >= 3 ? "today → with AI" : "today"}</span>
        <div className="wf-stats">
          <span><b>{steps.length}</b> steps</span>
          {before ? <span><b>{before}</b> min today</span> : null}
          {stage >= 1 && pains.length ? <span>🔥 <b>{pains.length}</b></span> : null}
          {stage >= 2 && ais.length ? <span>✨ <b>{ais.length}</b></span> : null}
        </div>
      </header>
      {!readOnly && !steps.length && k === "wf:steps" && scenarioTemplate(String(st["thread:scenario"] ?? "")) ? (
        <div className="wf-start">
          <span>{scenarioTemplate(String(st["thread:scenario"]))!.icon} Your Lesson 3 scenario has a starter workflow: <b>{String(st["thread:scenario"])}</b></span>
          <button className="po-btn" onClick={() => loadSteps(op, steps, scenarioTemplate(String(st["thread:scenario"]))!)}>Start from it</button>
          <small>or map your own below</small>
        </div>
      ) : null}
      <p className="wf-tip">{readOnly && !steps.length ? "Each learner maps their own workflow here: steps, minutes, pain points and AI enhancements, then sees it redrawn with AI." : STAGE[Math.min(stage, STAGE.length - 1)]}</p>
      {lane(false)}
      {stage >= 3 && steps.length ? (
        <>
          <div className="wf-arrow" aria-hidden>With AI ↓</div>
          {lane(true)}
          <div className="wf-saved" role="img" aria-label={`${saved} minutes saved, ${pct}%`}>
            <div className="wf-bar"><i style={{ width: `${before ? (after / before) * 100 : 100}%` }} /></div>
            <span>{before ? <><b>{after}</b> min instead of <b>{before}</b>{saved ? <> · <em>{saved} min saved ({pct}%)</em></> : null}</> : "Add the minutes to see the time saved."}</span>
          </div>
        </>
      ) : null}
      {stage >= 5 ? (
        <div className="wf-brief">
          <header><span className="ex-mono">Business Brief · from your map</span><button onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button></header>
          <pre>{brief}</pre>
        </div>
      ) : null}
    </section>
  );
}

/** The meal recommender agent: what the class connects in Flowise, lit up step by step. */
export function AgentFlow({ stage }: { stage: number }) {
  const nodes: { k: string; icon: string; t: string; s: string; at: number }[] = [
    { k: "you", icon: "🙋", t: "You", s: "ask for a meal", at: 1 },
    { k: "agent", icon: "🤖", t: "Agent node", s: "system prompt", at: 1 },
    { k: "llm", icon: "⚡", t: "Groq", s: "LLM API", at: 0 },
    { k: "tool", icon: "🧮", t: "Calculator tool", s: "cost estimate", at: 2 },
    { k: "out", icon: "🍽️", t: "Recommendation", s: "meal + cost", at: 2 },
    { k: "share", icon: "🔗", t: "Share Chatbot", s: "public URL", at: 3 },
  ];
  return (
    <section className="wf-agent" aria-label="The agent workflow">
      <header><span className="ex-mono">Agent workflow · in Flowise AI</span><span className="wf-stage">{["Accounts", "Agent", "Tool", "Share"][Math.min(stage, 3)]}</span></header>
      <ol>
        {nodes.map((x, i) => (
          <li key={x.k} className={`${stage >= x.at ? "lit" : ""}${stage === x.at ? " now" : ""}`} style={{ animationDelay: `${i * 80}ms` }}>
            <i aria-hidden>{x.icon}</i><b>{x.t}</b><small>{x.s}</small>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---- The workflow thread: one piece of work carried from Lesson 3 to Lesson 11 -----------------
export type ThreadStop = { label: string; lesson: number; title: string; kind?: "scenario" | "workflow"; key?: string };
export type Thread = { id: string; label: string; kind?: "scenario" | "workflow"; stops: ThreadStop[] };
const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** What the thread holds at one stop, in a line or two. */
function stopValue(stop: ThreadStop, st: St): string {
  if (stop.kind === "scenario") {
    const f = Array.isArray(st["thread:factors"]) ? (st["thread:factors"] as string[]) : [];
    return [s(st["thread:scenario"]), f.length ? `Factors: ${f.join(", ")}` : ""].filter(Boolean).join(" · ");
  }
  if (stop.kind === "workflow") {
    const w = Array.isArray(st["wf:steps"]) ? (st["wf:steps"] as WfStep[]) : [];
    if (!w.length) return "";
    const b = w.reduce((a, x) => a + n(x.min), 0), a = w.reduce((t, x) => t + (x.ai ? (x.amin !== undefined ? n(x.amin) : n(x.min)) : n(x.min)), 0);
    const first = w.find((x) => x.first);
    return `${w.map((x) => x.t).join(" → ")}${b ? ` · ${b} → ${a} min` : ""}${first ? ` · first move: ${first.t}` : ""}`;
  }
  return stop.key ? s(st[stop.key]) : "";
}

export function ThreadLine({ thread, st }: { thread: Thread; st: St }) {
  const here = thread.stops.findIndex((x) => x.label === thread.label);
  return (
    <section className="th-line" aria-label="Your workflow thread">
      <header><span className="ex-mono">Your workflow thread · Lesson {thread.stops[0]?.lesson} → {thread.stops[thread.stops.length - 1]?.lesson}</span><span className="th-note">One workflow, refined all class long</span></header>
      <ol>
        {thread.stops.map((x, i) => {
          const val = stopValue(x, st);
          return (
            <li key={x.label} className={`${val ? "has" : ""}${i === here ? " now" : ""}${i < here ? " past" : ""}`} title={val || undefined}>
              <i>{val ? "✓" : i + 1}</i>
              <span className="th-l">L{x.lesson} · {x.label}</span>
              <span className="th-v">{val || (i === here ? "You are here" : i < here ? "Not captured yet" : "Later")}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Area({ k, st, op, readOnly, placeholder, label, rows = 3 }: { k: string; st: St; op: (o: StateOp) => void; readOnly?: boolean; placeholder: string; label: string; rows?: number }) {
  const saved = s(st[k]);
  const [v, setV] = useState(saved);
  const [was, setWas] = useState(saved);
  if (saved !== was) { setWas(saved); setV(saved); }
  return <textarea className="po-text" aria-label={label} rows={rows} value={v} placeholder={placeholder} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={() => v.trim() !== saved && op({ key: k, op: "set", value: v.trim() || null })} />;
}

type Item = { t: string; title?: string; text?: string; items?: Item[] };
const SCENE_ICON = ["🚀", "💰", "🤝", "💬", "🎓"];
const FACTOR_ICON = ["🎯", "📚", "🌱", "⚡", "🧭", "🔁", "🛡️"];

/** Lesson 3, Success Factor Simulation: pick a scenario, pick 3 of the 7 factors, answer per factor with a prompt for the LLM. */
export function SimulationBoard({ items, intro, st, op, readOnly }: { items: Item[]; intro: string; st: St; op: (o: StateOp) => void; readOnly?: boolean }) {
  const ref = items.find((x) => x.t === "text"), pick = items.find((x) => x.t === "q"), apply = items.find((x) => x.t === "step");
  const factors = (ref?.text ?? "").split(/\n{2,}/).map((p) => /^\s*\d+\.\s*(.+?)\s+—\s+(.+)$/s.exec(p.trim())).filter(Boolean).map((m) => ({ name: m![1]!.trim(), desc: m![2]!.trim() }));
  const scenes = (pick?.text ?? "").split("\n").map((l) => l.replace(/^\s*[-•]\s+/, "").trim()).filter(Boolean);
  const qs = (apply?.items ?? []).filter((x) => x.t === "q").map((x) => x.text ?? "");
  const scenario = s(st["thread:scenario"]), chosen = Array.isArray(st["thread:factors"]) ? (st["thread:factors"] as string[]) : [];
  const [own, setOwn] = useState(scenario && !scenes.includes(scenario) ? scenario : "");
  const [copied, setCopied] = useState(false);
  const brief = s(st["thread:brief"]), tpl = scenarioTemplate(scenario);
  const wf = Array.isArray(st["wf:steps"]) ? (st["wf:steps"] as WfStep[]) : [];
  const [sure, setSure] = useState(false);
  // Picking a scenario brings its template's brief, unless the group already wrote its own.
  const setScene = (v: string) => {
    op({ key: "thread:scenario", op: "set", value: v || null });
    const was = scenarioTemplate(scenario), next = scenarioTemplate(v);
    if (!brief || brief === was?.brief) op({ key: "thread:brief", op: "set", value: next?.brief ?? null });
    setSure(false);
  };
  const useFactors = (t: ScenarioTemplate) => op({ key: "thread:factors", op: "set", value: t.factors.filter((f) => factors.some((x) => x.name === f)) });
  const loadWorkflow = (t: ScenarioTemplate) => { loadSteps(op, wf, t); setSure(false); };
  const toggle = (name: string) => op({ key: "thread:factors", op: "set", value: chosen.includes(name) ? chosen.filter((x) => x !== name) : chosen.length >= 3 ? chosen : [...chosen, name] });
  const fkey = (name: string, qi: number) => `thread:f:${name}:${qi}`;
  const prompt = `Our scenario: ${scenario || "…"}${brief ? `\n${brief}` : ""}${s(st["thread:data"]) ? `\nOur own data: ${s(st["thread:data"])}` : ""}\n\nAI-Native Success Factors we picked:\n${chosen.map((c) => { const f = factors.find((x) => x.name === c); return `- ${c}${f ? ` — ${f.desc}` : ""}`; }).join("\n") || "- …"}\n\nHelp us answer these questions:\n${qs.map((q) => `- ${q}`).join("\n")}`;
  const total = 2 + chosen.length * qs.length, done = (scenario ? 1 : 0) + (chosen.length === 3 ? 1 : 0) + chosen.reduce((a, c) => a + qs.filter((_, qi) => s(st[fkey(c, qi)])).length, 0);
  const copy = () => navigator.clipboard.writeText(prompt).then(() => (setCopied(true), window.setTimeout(() => setCopied(false), 1800))).catch(() => undefined);
  return (
    <div className="wb-main sim">
      <div className={`wb-progress${done === total && chosen.length === 3 ? " done" : ""}`} role="img" aria-label={`${done} of ${total} done`}><i style={{ width: `${(done / total) * 100}%` }} /><span>{done === total && chosen.length === 3 ? "Scenario set · on to Lesson 9 ✓" : `${done} of ${total} done`}</span></div>
      {intro ? <div className="wb-text wb-intro"><p>{intro}</p></div> : null}
      <section className="po-panel wb-step">
        <header><i>1</i><b>{pick?.title ?? "Step 1"}</b></header>
        <div className="sim-scenes">
          {scenes.map((x, i) => {
            const t = scenarioTemplate(x);
            return (
              <button key={x} className={scenario === x ? "on" : ""} aria-pressed={scenario === x} disabled={readOnly} onClick={() => { setOwn(""); setScene(scenario === x ? "" : x); }} style={{ animationDelay: `${i * 60}ms` }}>
                <i aria-hidden>{t?.icon ?? SCENE_ICON[i] ?? "•"}</i>
                <span>{x}</span>
                {t ? <><em>{t.facts[0]?.stat}</em><small>{t.hook}</small></> : null}
              </button>
            );
          })}
        </div>
        {tpl ? (
          <div className="sim-tpl" key={tpl.scenario}>
            <header><span className="ex-mono">{tpl.icon} Scenario template · from published research · yours to change</span></header>
            <label className="sim-brief"><b>The situation</b>
              <Area k="thread:brief" st={st} op={op} readOnly={readOnly} placeholder="Describe the situation in your own words" label="The situation" />
              {!readOnly && brief !== tpl.brief ? <button className="sim-link" onClick={() => op({ key: "thread:brief", op: "set", value: tpl.brief })}>↺ Back to the template text</button> : null}
            </label>
            <div className="sim-facts">
              {tpl.facts.map((f) => (
                <div key={f.stat + f.source} className="sim-fact">
                  <b>{f.stat}</b><p>{f.text}</p>
                  <a href={f.url} target="_blank" rel="noreferrer noopener">{f.source}, {f.year} ↗</a>
                </div>
              ))}
            </div>
            <label className="sim-brief"><b>Our own data</b>
              <Area k="thread:data" st={st} op={op} readOnly={readOnly} rows={2} placeholder="Add your organization's numbers: volumes, costs, times, scores…" label="Our own data" />
            </label>
            <div className="sim-sugg">
              <div><b>Suggested factors</b><span>{tpl.factors.join(" · ")}</span><small>{tpl.why}</small></div>
              {!readOnly ? <button className="po-btn" disabled={tpl.factors.every((f) => chosen.includes(f)) && chosen.length === 3} onClick={() => useFactors(tpl)}>{tpl.factors.every((f) => chosen.includes(f)) && chosen.length === 3 ? "In use ✓" : "Use these 3"}</button> : null}
            </div>
            <div className="sim-sugg">
              <div>
                <b>Starter workflow for Lesson 9</b>
                <ol className="sim-chain">{tpl.workflow.map((w, i) => (<li key={i} className={`${w.pain ? "pain" : ""}${w.ai ? " ai" : ""}`}>{w.pain ? "🔥 " : ""}{w.ai ? "✨ " : ""}{w.t}</li>))}</ol>
                <small>Minutes are illustrative: replace them with your own in Lesson 9.</small>
              </div>
              {!readOnly ? (wf.length && !sure ? <button className="po-btn plain" onClick={() => setSure(true)}>Replace my workflow…</button>
                : sure ? <span className="sim-sure">Replace your {wf.length} steps? <button className="po-btn" onClick={() => loadWorkflow(tpl)}>Yes, replace</button><button className="po-btn plain" onClick={() => setSure(false)}>Keep mine</button></span>
                : <button className="po-btn" onClick={() => loadWorkflow(tpl)}>Start Lesson 9 with it</button>) : null}
              {wf.length && !sure ? <small className="sim-in">✓ Your Lesson 9 map has {wf.length} steps</small> : null}
            </div>
          </div>
        ) : null}
        <input className="ex-add" value={own} disabled={readOnly} aria-label="Our own scenario" placeholder="…or our own scenario, Enter" onChange={(e) => setOwn(e.target.value)} onKeyDown={(e) => e.key === "Enter" && own.trim() && setScene(own.trim())} onBlur={() => own.trim() && own.trim() !== scenario && setScene(own.trim())} />
      </section>
      <section className="po-panel wb-step">
        <header><i>2</i><b>{apply?.title ?? "Step 2"}</b><span className="wb-mins">{chosen.length} of 3 picked</span></header>
        {apply?.text ? <div className="wb-text"><p>{apply.text}</p></div> : null}
        <div className="sim-factors">
          {factors.map((f, i) => {
            const on = chosen.includes(f.name), full = !on && chosen.length >= 3;
            return (
              <button key={f.name} className={`${on ? "on" : ""}${full ? " full" : ""}`} aria-pressed={on} disabled={readOnly || full} onClick={() => toggle(f.name)} title={f.desc}>
                <i aria-hidden>{on ? "✓" : FACTOR_ICON[i]}</i><b>{i + 1}. {f.name}</b><small>{f.desc}</small>
              </button>
            );
          })}
        </div>
        {chosen.length ? (
          <>
            <div className="wf-brief"><header><span className="ex-mono">Prompt for your LLM</span><button onClick={copy}>{copied ? "Copied ✓" : "Copy"}</button></header><pre>{prompt}</pre></div>
            <div className="sim-answers">
              {chosen.map((c, ci) => (
                <div key={c} className="sim-answer" style={{ animationDelay: `${ci * 80}ms` }}>
                  <b><i aria-hidden>{FACTOR_ICON[factors.findIndex((f) => f.name === c)] ?? "•"}</i>{c}</b>
                  {qs.map((q, qi) => (
                    <label key={qi} className={`wb-q${s(st[fkey(c, qi)]) ? " has" : ""}`}><span>{q}</span><Area k={fkey(c, qi)} st={st} op={op} readOnly={readOnly} placeholder="Your answer" label={`${c}: ${q}`} /></label>
                  ))}
                </div>
              ))}
            </div>
          </>
        ) : <p className="po-note" style={{ margin: 0 }}>Pick 3 factors to get the prompt and the questions for each.</p>}
      </section>
    </div>
  );
}
