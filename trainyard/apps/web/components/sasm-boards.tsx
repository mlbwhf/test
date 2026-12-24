"use client";

// The exercise boards of the AI-Empowered SAFe Advanced Scrum Master class that have no board
// elsewhere:
// - Is the InSight Analytics team high-performing? Each of the six characteristics judged on its
//   own, with the group's rationale, before the group decides on the team as a whole;
// - 5-minute question overhaul: each question turned into a coaching moment, either rephrased as a
//   powerful question or met with the coaching silence, against a five-minute clock.
// Each board keeps what the group does in the frame's state.

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { BoardProps } from "@/components/exercise-boards";

const INK = "#0d1815";
const SANS = "'Helvetica Neue',Helvetica,Arial";
const MONO = "600 11px 'JetBrains Mono'";
const str = (v: unknown) => (typeof v === "string" ? v : "");
type Item = { id: string; [k: string]: unknown };
const items = (v: unknown): Item[] => (Array.isArray(v) ? (v as Item[]).filter((x) => x && typeof x.id === "string") : []);
const label = (t: string, c = "#4d5a52") => <span style={{ font: MONO, letterSpacing: ".08em", color: c, textTransform: "uppercase" }}>{t}</span>;
const panel: CSSProperties = { background: "#fff", border: `2px solid ${INK}`, borderRadius: 12, boxShadow: `3px 3px 0 ${INK}`, padding: 14, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 };
const btn = (bg = "#fff"): CSSProperties => ({ cursor: "pointer", padding: "6px 12px", borderRadius: 8, border: `2px solid ${INK}`, background: bg, font: `700 12px ${SANS}`, color: INK });

/** A text field saved when it is left. */
function Note({ k, st, op, readOnly, placeholder, rows = 2, aria }: Pick<BoardProps, "st" | "op" | "readOnly"> & { k: string; placeholder: string; rows?: number; aria: string }) {
  const saved = str(st[k]);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return (
    <textarea
      aria-label={aria}
      rows={rows}
      value={v}
      placeholder={placeholder}
      disabled={readOnly}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== saved && op({ key: k, op: "set", value: v.trim() || null })}
      style={{ width: "100%", boxSizing: "border-box", resize: "vertical", border: `1.5px solid ${INK}33`, borderRadius: 8, padding: "8px 10px", font: `500 14px/1.4 ${SANS}`, color: INK, background: "#fffdf7" }}
    />
  );
}

/** A text field inside a list item, saved when it is left. */
function ItemNote({ item, field, listKey, op, readOnly, placeholder, aria }: Pick<BoardProps, "op" | "readOnly"> & { item: Item; field: string; listKey: string; placeholder: string; aria: string }) {
  const saved = str(item[field]);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return (
    <textarea
      aria-label={aria}
      rows={2}
      value={v}
      placeholder={placeholder}
      disabled={readOnly}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== saved && op({ key: listKey, op: "update", id: item.id, value: { [field]: v.trim() } })}
      style={{ width: "100%", boxSizing: "border-box", resize: "vertical", border: `1.5px solid ${INK}33`, borderRadius: 8, padding: "8px 10px", font: `500 14px/1.4 ${SANS}`, color: INK, background: "#fffdf7" }}
    />
  );
}

// ---- Lesson 3 · Is the InSight Analytics team high-performing? ----------------------------------

const TRAITS = ["Self-direction", "Shared accountability", "Healthy conflict", "Balanced perspectives", "Alignment on purpose", "Built-in quality"];
const VERDICTS: [string, string, string][] = [["yes", "Yes", "#bfe3c6"], ["partly", "Partly", "#ffe3a3"], ["no", "No", "#f6c4b8"]];

export function SasmHighPerformingBoard({ st, op, readOnly }: BoardProps) {
  const verdict = (i: number) => str(st[`v:${i}`]);
  const count = (k: string) => TRAITS.filter((_, i) => verdict(i) === k).length;
  const judged = TRAITS.filter((_, i) => verdict(i)).length;
  const overall = str(st.overall);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.7fr) minmax(240px,1fr)", gap: 16, alignItems: "start", color: INK, font: `500 14px ${SANS}` }}>
      <section style={panel}>
        {label("Step 1 · Each characteristic, one at a time")}
        {TRAITS.map((t, i) => {
          const v = verdict(i);
          const tone = VERDICTS.find(([k]) => k === v)?.[2];
          return (
            <div key={t} style={{ display: "grid", gridTemplateColumns: "minmax(150px,.8fr) auto minmax(0,1.4fr)", gap: 10, alignItems: "center", padding: "8px 10px", borderRadius: 10, background: tone ? `${tone}66` : "#f7f4ec", border: `1.5px solid ${INK}22` }}>
              <b style={{ font: `800 15px ${SANS}` }}>{t}</b>
              <div role="group" aria-label={`${t}: does the team show it?`} style={{ display: "flex", gap: 4 }}>
                {VERDICTS.map(([k, l, c]) => (
                  <button key={k} disabled={readOnly} aria-pressed={v === k} onClick={() => op({ key: `v:${i}`, op: "set", value: v === k ? null : k })} style={{ ...btn(v === k ? c : "#fff"), padding: "4px 10px", boxShadow: v === k ? `2px 2px 0 ${INK}` : "none" }}>
                    {l}
                  </button>
                ))}
              </div>
              <Note k={`r:${i}`} st={st} op={op} readOnly={readOnly} rows={1} placeholder="What in the scenario tells you so?" aria={`${t}: our rationale`} />
            </div>
          );
        })}
      </section>
      <section style={{ ...panel, background: "#fbf6e8" }}>
        {label("Step 2 · The team as a whole")}
        <div style={{ display: "flex", height: 18, borderRadius: 9, overflow: "hidden", border: `2px solid ${INK}` }} aria-label={`${count("yes")} yes, ${count("partly")} partly, ${count("no")} no`}>
          {VERDICTS.map(([k, , c]) => (count(k) ? <span key={k} style={{ flex: count(k), background: c }} /> : null))}
          {TRAITS.length - judged ? <span style={{ flex: TRAITS.length - judged, background: "#fff" }} /> : null}
        </div>
        <span style={{ font: `600 13px ${SANS}` }}>{VERDICTS.map(([k, l]) => `${l} ${count(k)}`).join(" · ")} · {TRAITS.length - judged} to go</span>
        <span style={{ font: `800 17px ${SANS}` }}>Is InSight Analytics a high-performing team?</span>
        <div role="group" aria-label="Our decision" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {[["yes", "Yes, high-performing", "#bfe3c6"], ["no", "Not yet", "#f6c4b8"]].map(([k, l, c]) => (
            <button key={k} disabled={readOnly} aria-pressed={overall === k} onClick={() => op({ key: "overall", op: "set", value: overall === k ? null : k })} style={{ ...btn(overall === k ? c : "#fff"), boxShadow: overall === k ? `2px 2px 0 ${INK}` : "none" }}>
              {l}
            </button>
          ))}
        </div>
        <Note k="why" st={st} op={op} readOnly={readOnly} rows={5} placeholder="Our rationale, to share with the class" aria="Our rationale" />
        {judged < TRAITS.length ? <span style={{ font: `500 12px ${SANS}`, color: "#4d5a52" }}>Judge every characteristic before you decide.</span> : null}
      </section>
    </div>
  );
}

// ---- Lesson 3 · 5-minute question overhaul --------------------------------------------------------

const MOVES: [string, string, string][] = [["rephrase", "Rephrase as a powerful question", "#c9e2f6"], ["silence", "Use the coaching silence", "#e2d6f5"]];
const LIMIT = 5 * 60;

export function SasmQuestionOverhaulBoard({ st, op, readOnly }: BoardProps) {
  const qs = items(st.q);
  const [left, setLeft] = useState(LIMIT);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setLeft((s) => (s <= 1 ? (setRunning(false), 0) : s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [running]);
  const [draft, setDraft] = useState("");
  const add = () => {
    if (draft.trim()) op({ key: "q", op: "push", value: { text: draft.trim() } });
    setDraft("");
  };
  const done = qs.filter((q) => (str(q.move) === "rephrase" && str(q.better)) || (str(q.move) === "silence" && str(q.hold))).length;
  const pct = left / LIMIT;
  const R = 34, C = 2 * Math.PI * R;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, color: INK, font: `500 14px ${SANS}` }}>
      <div style={{ ...panel, flexDirection: "row", alignItems: "center", gap: 16, flexWrap: "wrap", background: "#fbf6e8" }}>
        <svg width={84} height={84} viewBox="0 0 84 84" role="img" aria-label={`${Math.floor(left / 60)} minutes ${left % 60} seconds left`}>
          <circle cx={42} cy={42} r={R} fill="#fff" stroke={`${INK}22`} strokeWidth={8} />
          <circle cx={42} cy={42} r={R} fill="none" stroke={left < 60 ? "#d4502f" : INK} strokeWidth={8} strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 42 42)" strokeLinecap="round" />
          <text x={42} y={48} textAnchor="middle" style={{ font: `800 17px ${SANS}`, fill: INK }}>{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</text>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: "1 1 260px", minWidth: 0 }}>
          <b style={{ font: `800 17px ${SANS}` }}>Five minutes: turn each question into a coaching moment.</b>
          <span>{qs.length ? `${done} of ${qs.length} questions overhauled.` : "Add the questions from the slide, one per line."}</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button style={btn(running ? "#fff" : "#ffd25e")} onClick={() => (left === 0 && setLeft(LIMIT), setRunning(!running))}>{running ? "Pause" : left === LIMIT ? "▶ Start 5:00" : left === 0 ? "▶ Again" : "▶ Resume"}</button>
          <button style={btn()} onClick={() => (setRunning(false), setLeft(LIMIT))}>Reset</button>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 12 }}>
        {qs.map((q, i) => {
          const move = str(q.move);
          const tone = MOVES.find(([k]) => k === move)?.[2];
          return (
            <section key={q.id} style={{ ...panel, background: tone ? `${tone}55` : "#fff" }}>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <span style={{ font: `800 13px ${SANS}`, background: INK, color: "#fff", borderRadius: 6, padding: "2px 7px" }}>{i + 1}</span>
                <span style={{ flex: 1, font: `700 15px/1.35 ${SANS}` }}>“{str(q.text)}”</span>
                {!readOnly ? <button aria-label={`Remove question ${i + 1}`} onClick={() => op({ key: "q", op: "remove", id: q.id })} style={{ border: 0, background: "none", cursor: "pointer", font: `700 15px ${SANS}`, color: "#a33" }}>×</button> : null}
              </div>
              <div role="group" aria-label={`Question ${i + 1}: your option`} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {MOVES.map(([k, l, c]) => (
                  <button key={k} disabled={readOnly} aria-pressed={move === k} onClick={() => op({ key: "q", op: "update", id: q.id, value: { move: move === k ? "" : k } })} style={{ ...btn(move === k ? c : "#fff"), boxShadow: move === k ? `2px 2px 0 ${INK}` : "none" }}>
                    {l}
                  </button>
                ))}
              </div>
              {move === "rephrase" ? <ItemNote item={q} field="better" listKey="q" op={op} readOnly={readOnly} placeholder="The powerful question you would ask instead" aria={`Question ${i + 1}: rephrased`} /> : null}
              {move === "silence" ? <ItemNote item={q} field="hold" listKey="q" op={op} readOnly={readOnly} placeholder="What you hold back, and what you hope the silence opens up" aria={`Question ${i + 1}: the coaching silence`} /> : null}
            </section>
          );
        })}
      </div>
      {!readOnly ? (
        <input aria-label="Add a question" value={draft} placeholder="+ add a question from the slide, Enter" onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} onBlur={add} style={{ width: "100%", boxSizing: "border-box", border: `1.5px dashed ${INK}55`, borderRadius: 8, padding: "9px 12px", font: `500 14px ${SANS}`, background: "transparent" }} />
      ) : null}
    </div>
  );
}

export const SASM_KINDS = new Set(["sasm-hpt", "sasm-qo"]);
const BOARDS: Record<string, (p: BoardProps) => ReactNode> = { "sasm-hpt": SasmHighPerformingBoard, "sasm-qo": SasmQuestionOverhaulBoard };
export function SasmBoard(props: BoardProps & { kind: string }) {
  const B = BOARDS[props.kind] ?? SasmHighPerformingBoard;
  return <B {...props} />;
}
