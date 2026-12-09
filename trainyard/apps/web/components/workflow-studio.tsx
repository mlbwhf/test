"use client";
// Where a class activity works on a workflow, the workflow is drawn, not just written about.
// WorkflowStudio: the learner's own workflow as a line of steps (today), the pain points and AI
// enhancements marked on it, the same line with AI, the time it saves, the first move and a brief.
// Each step of the activity's walk turns on the next layer. AgentFlow: the agent the class builds
// in Flowise, its parts lighting up as the walk reaches them.
import { useState } from "react";
import type { StateOp } from "@trainyard/core";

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
