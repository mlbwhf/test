"use client";

// SAFe for Architects lesson 1, Shared architecture responsibility, as a relay between the roles.
// The group picks its focus (Delivery Speed or Solution Quality), then works in each architect's hat:
// what that architect needs and from whom, and what it does or produces. A need asked of another
// architect lands in that architect's column as "asked of you", to accept into what it produces, so
// the three roles have to answer each other. Under it: where the inputs come from, and the requests
// no one has picked up yet.

import { useState } from "react";
import type { BoardProps } from "@/components/exercise-boards";
import { BoardTour, type TourStep } from "@/components/board-tour";

interface Item {
  id: string;
  lane: "in" | "do";
  role: number;
  text: string;
  /** For an input: who provides it (an index in SOURCES). */
  from?: number;
  /** For an output that answers another architect's request: that request's id. */
  answers?: string;
}

const INK = "#0d1815";
const SANS = "'Helvetica Neue',Helvetica,Arial";
const MONO = "600 11px 'JetBrains Mono'";
const ROLES = [
  { name: "Enterprise Architect", short: "Enterprise", scope: "across Value Streams", col: "#2f6db5", tint: "#e3ecf8", hat: { speed: "You set the technology strategy for the whole portfolio. What do you decide once, so every train moves faster?", quality: "You set the technology strategy for the whole portfolio. Which standards keep every solution sound without slowing it down?" } },
  { name: "Solution Architect", short: "Solution", scope: "across systems", col: "#d9601a", tint: "#fbe8dc", hat: { speed: "You make many systems work as one solution. How do you keep the trains from waiting on each other?", quality: "You make many systems work as one solution. How do you make sure the pieces fit and the whole stays reliable?" } },
  { name: "System Architect", short: "System", scope: "single system", col: "#7f9c12", tint: "#f0f5da", hat: { speed: "You work with one ART’s teams every day. What runway do they need so they never stop to wait for architecture?", quality: "You work with one ART’s teams every day. How do you build quality into the system as it grows?" } },
];
/** Who an architect can need something from: the three architects, then the people around them. */
const SOURCES = ["Enterprise Architect", "Solution Architect", "System Architect", "Business Owners", "Product / Solution Management", "Agile Teams", "RTE / STE", "System Team", "Customers", "Shared Services", "Suppliers"];
const FOCUS = {
  speed: { label: "⚡ Delivery Speed", col: "#e29a00", bg: "#fff3c4" },
  quality: { label: "◆ Solution Quality", col: "#2f8f5b", bg: "#dff3e6" },
};
const label = (t: string, c = "#4d5a52") => <span style={{ font: MONO, letterSpacing: ".08em", color: c, textTransform: "uppercase" }}>{t}</span>;

const TOUR: TourStep[] = [
  { target: "focus", title: "Choose the focus", text: "Pick what the class is improving: Delivery Speed or Solution Quality. The prompts on every hat change with it." },
  { target: "hats", title: "Wear the three hats", text: "Each column is one SAFe architect role: Enterprise, Solution and System. Split your group so someone wears each hat, and think as that role, not as yourself." },
  { target: "inputs", title: "What do you need, and from whom?", text: "Add the inputs your role needs and pick who they come from. When you ask another architect, the request lands in their column under “Asked of you”.", tryIt: "Solution Architect needs “NFRs for the new API” from the System Architect." },
  { target: "outputs", title: "What do you produce?", text: "Add what your role delivers to the others. Answer a request from another architect with “I’ll produce it”, and the relay is closed." },
  { target: "debrief", title: "Debrief", text: "The debrief shows where the inputs come from, which requests between architects are still open, and the questions to discuss before you share with the class." },
];

export function ArchShareBoard({ st, op, readOnly }: BoardProps) {
  const focus = st.focus === "quality" ? "quality" : st.focus === "speed" ? "speed" : null;
  const items = (Array.isArray(st.items) ? st.items : []) as Item[];
  const [from, setFrom] = useState<Record<number, number>>({});
  const add = (role: number, lane: "in" | "do", text: string, extra: Partial<Item> = {}) => {
    if (readOnly || !text.trim()) return;
    op({ key: "items", op: "push", value: { lane, role, text: text.trim(), ...(lane === "in" ? { from: from[role] ?? 3 } : {}), ...extra } });
  };
  const del = (id: string) => !readOnly && op({ key: "items", op: "remove", id });
  const answered = new Set(items.filter((i) => i.answers).map((i) => i.answers));
  const asks = (r: number) => items.filter((i) => i.lane === "in" && i.from === r && i.role !== r);
  const open = items.filter((i) => i.lane === "in" && i.from != null && i.from < 3 && i.from !== i.role && !answered.has(i.id));
  const bySource = SOURCES.map((s, i) => ({ s, n: items.filter((x) => x.lane === "in" && x.from === i).length })).filter((x) => x.n);

  const enter = (role: number, lane: "in" | "do") => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    add(role, lane, e.currentTarget.value);
    e.currentTarget.value = "";
  };

  return (
    <div data-tour-scope="arch-share" style={{ display: "flex", flexDirection: "column", gap: 16, font: `500 14px ${SANS}`, color: INK }}>
      <BoardTour id="arch-share" title="Shared architecture responsibility" steps={TOUR} />
      {/* focus */}
      <div data-tour="focus" style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", border: `2px solid ${INK}`, borderRadius: 10, background: focus ? FOCUS[focus].bg : "#fffaf0", padding: "12px 14px", boxShadow: `3px 3px 0 ${INK}` }}>
        {label("1 · Our focus")}
        {(["speed", "quality"] as const).map((f) => (
          <button key={f} disabled={readOnly} onClick={() => op({ key: "focus", op: "set", value: f })} style={{ cursor: "pointer", padding: "8px 16px", borderRadius: 99, border: `2px solid ${INK}`, background: focus === f ? FOCUS[f].col : "#fff", color: focus === f ? "#fff" : INK, font: `800 15px ${SANS}`, boxShadow: focus === f ? `2px 2px 0 ${INK}` : "none" }}>
            {FOCUS[f].label}
          </button>
        ))}
        <span style={{ font: `500 13px/1.4 ${SANS}`, color: "#4d5a52", flex: "1 1 260px" }}>Pick one, then put on each architect’s hat in turn. Who in your group plays which role?</span>
      </div>

      {/* the three hats */}
      <div data-tour="hats" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))", gap: 14 }}>
        {ROLES.map((r, ri) => {
          const ins = items.filter((i) => i.role === ri && i.lane === "in");
          const outs = items.filter((i) => i.role === ri && i.lane === "do");
          const askedOfMe = asks(ri);
          return (
            <div key={r.name} style={{ border: `2px solid ${INK}`, borderRadius: 12, background: r.tint, display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: `4px 4px 0 ${INK}` }}>
              <div style={{ background: r.col, color: "#fff", padding: "12px 14px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span aria-hidden="true" style={{ font: "22px/1 sans-serif" }}>🎩</span>
                  <b style={{ font: "800 18px Syne" }}>{r.name}</b>
                </div>
                <span style={{ font: `italic 500 13px ${SANS}` }}>{r.scope}</span>
                <p style={{ margin: "8px 0 0", font: `500 13.5px/1.4 ${SANS}` }}>{r.hat[focus ?? "speed"]}</p>
              </div>

              {/* inputs */}
              <div data-tour={ri === 0 ? "inputs" : undefined} style={{ padding: "10px 12px", borderBottom: `2px dashed ${INK}55`, display: "flex", flexDirection: "column", gap: 6 }}>
                {label("Inputs · I need")}
                {ins.map((i) => (
                  <div key={i.id} style={{ background: "#fff", border: `1.5px solid ${INK}`, borderRadius: 6, padding: "6px 8px", font: `600 13.5px/1.3 ${SANS}`, display: "flex", gap: 6, alignItems: "flex-start" }}>
                    <span style={{ flex: 1 }}>
                      {i.text}
                      <span style={{ display: "block", font: `600 11.5px ${SANS}`, color: i.from != null && i.from < 3 ? ROLES[i.from]!.col : "#4d5a52" }}>
                        ← from {SOURCES[i.from ?? 3]}
                        {i.from != null && i.from < 3 && i.from !== ri ? (answered.has(i.id) ? " · ✓ answered" : " · waiting") : ""}
                      </span>
                    </span>
                    {!readOnly ? <button onClick={() => del(i.id)} aria-label="Remove" style={{ all: "unset", cursor: "pointer", opacity: 0.5 }}>✕</button> : null}
                  </div>
                ))}
                {!readOnly ? (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <select value={from[ri] ?? 3} onChange={(e) => setFrom({ ...from, [ri]: +e.target.value })} aria-label="Who provides it" style={{ font: `600 12px ${SANS}`, border: `1.5px solid ${INK}`, borderRadius: 6, padding: "3px 4px", background: "#fff", maxWidth: 150 }}>
                      {SOURCES.map((s, i) => (i === ri ? null : <option key={s} value={i}>from {s}</option>))}
                    </select>
                    <input onKeyDown={enter(ri, "in")} placeholder="+ what I need, Enter" style={{ all: "unset", flex: "1 1 120px", borderBottom: "1.5px dashed #0d181888", padding: "3px 2px", font: `500 13px ${SANS}` }} />
                  </div>
                ) : null}
              </div>

              {/* asked of me */}
              {askedOfMe.length ? (
                <div style={{ padding: "10px 12px", background: "#fff8dc", borderBottom: `2px dashed ${INK}55`, display: "flex", flexDirection: "column", gap: 6 }}>
                  {label("Asked of you by the other architects", "#a05a00")}
                  {askedOfMe.map((a) => (
                    <div key={a.id} style={{ display: "flex", gap: 6, alignItems: "center", font: `600 13px/1.3 ${SANS}` }}>
                      <span style={{ flex: 1 }}>
                        “{a.text}” <span style={{ color: ROLES[a.role]!.col }}>· {ROLES[a.role]!.short}</span>
                      </span>
                      {answered.has(a.id) ? (
                        <span style={{ color: "#1f8a4c", fontWeight: 800 }}>✓</span>
                      ) : !readOnly ? (
                        <button onClick={() => add(ri, "do", a.text, { answers: a.id })} style={{ cursor: "pointer", padding: "2px 8px", borderRadius: 99, border: `1.5px solid ${INK}`, background: "#ffd37a", font: `700 11.5px ${SANS}` }}>
                          I’ll produce it
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              {/* architecture */}
              <div data-tour={ri === 0 ? "outputs" : undefined} style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
                {label(`Architecture · I do or produce${focus ? (focus === "speed" ? " for speed" : " for quality") : ""}`)}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {outs.map((o, k) => (
                    <span key={o.id} style={{ background: focus ? FOCUS[focus].bg : "#ffd37a", border: `2px solid ${INK}`, borderRadius: 6, padding: "7px 10px", font: `600 13.5px/1.3 ${SANS}`, boxShadow: `2px 2px 0 ${INK}`, transform: `rotate(${[-1.2, 0.8, -0.4, 1.4][k % 4]}deg)` }}>
                      {o.answers ? "↩ " : ""}
                      {o.text}
                      {!readOnly ? <button onClick={() => del(o.id)} aria-label="Remove" style={{ all: "unset", cursor: "pointer", opacity: 0.5, marginLeft: 6 }}>✕</button> : null}
                    </span>
                  ))}
                </div>
                {!readOnly ? <input onKeyDown={enter(ri, "do")} placeholder="+ what I do or produce, Enter" style={{ all: "unset", marginTop: "auto", borderBottom: "1.5px dashed #0d181888", padding: "3px 2px", font: `500 13px ${SANS}` }} /> : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* debrief */}
      <div data-tour="debrief" style={{ border: `2px solid ${INK}`, borderRadius: 10, background: "#fff", overflow: "hidden" }}>
        <div style={{ background: "#ffd37a", borderBottom: `2px solid ${INK}`, padding: "10px 14px", font: "800 16px Syne" }}>2 · The flow between roles</div>
        <div style={{ padding: "12px 14px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 14 }}>
          <div>
            {label("Where the inputs come from")}
            <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
              {bySource.length ? bySource.map((x) => (
                <div key={x.s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 150, font: `600 12.5px ${SANS}` }}>{x.s}</span>
                  <span style={{ height: 12, width: x.n * 22, background: SOURCES.indexOf(x.s) < 3 ? ROLES[SOURCES.indexOf(x.s)]!.col : "#7a8a84", borderRadius: 3 }} />
                  <b>{x.n}</b>
                </div>
              )) : <span style={{ color: "#4d5a52" }}>Add the inputs each architect needs.</span>}
            </div>
          </div>
          <div>
            {label("Requests between architects not picked up yet", "#c2412d")}
            <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
              {open.length ? open.map((o) => (
                <span key={o.id} style={{ font: `500 13px/1.35 ${SANS}` }}>
                  <b style={{ color: ROLES[o.role]!.col }}>{ROLES[o.role]!.short}</b> → <b style={{ color: ROLES[o.from!]!.col }}>{ROLES[o.from!]!.short}</b>: {o.text}
                </span>
              )) : <span style={{ color: items.length ? "#1f8a4c" : "#4d5a52", fontWeight: items.length ? 700 : 500 }}>{items.length ? "✓ Every architect answered the others" : "Ask another architect for something to start the relay."}</span>}
            </div>
          </div>
          <div>
            {label("Talk about it")}
            <ul style={{ margin: "6px 0 0", paddingLeft: 18, font: `500 13px/1.45 ${SANS}` }}>
              <li>Which role carries most of the {focus === "quality" ? "quality" : "speed"}? Is that the right one?</li>
              <li>Which inputs come from people who are not architects? Do they know you need them?</li>
              <li>What would the customer notice first if one hat were missing?</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
