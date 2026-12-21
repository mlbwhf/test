"use client";

// The exercise boards of the AI-Empowered SAFe Scrum Master class that have no board elsewhere:
// - Agile team roles and responsibilities: the 24 responsibility cards dragged onto the Team, PO
//   and Scrum Master/Team Coach Venn diagram, with the trainer's key to debrief against;
// - The role of the Scrum Master in SAFe: one responsibility, its practices in three lanes, and a
//   two-minute overview with a presenter's timer;
// - Iteration Planning: the course's fourteen backlog items, sized and planned against capacity,
//   with the acceptance criteria only the Product Owner opens;
// - WIP improvement opportunities: the course's Kanban, where story 16 has just been finished,
//   played once with no WIP constraint and once with the six-story limit.
// Each board keeps what the group does in the frame's state.

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { BoardProps } from "@/components/exercise-boards";
import { BoardTour, type TourStep } from "@/components/board-tour";

const INK = "#0d1815";
const SANS = "'Helvetica Neue',Helvetica,Arial";
const MONO = "600 11px 'JetBrains Mono'";
const str = (v: unknown) => (typeof v === "string" ? v : "");
const label = (t: string, c = "#4d5a52") => <span style={{ font: MONO, letterSpacing: ".08em", color: c, textTransform: "uppercase" }}>{t}</span>;
const panel: CSSProperties = { background: "#fff", border: `2px solid ${INK}`, borderRadius: 12, boxShadow: `3px 3px 0 ${INK}`, padding: 14, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 };
const btn = (bg = "#fff"): CSSProperties => ({ cursor: "pointer", padding: "6px 12px", borderRadius: 8, border: `2px solid ${INK}`, background: bg, font: `700 12px ${SANS}`, color: INK });

/** A text field saved when it is left. */
function Note({ k, st, op, readOnly, placeholder, rows = 3, aria }: Pick<BoardProps, "st" | "op" | "readOnly"> & { k: string; placeholder: string; rows?: number; aria: string }) {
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

/** One line to add a sticky, Enter to keep it. */
function AddLine({ placeholder, onAdd, aria }: { placeholder: string; onAdd: (t: string) => void; aria: string }) {
  const [v, setV] = useState("");
  const add = () => {
    if (v.trim()) onAdd(v.trim());
    setV("");
  };
  return <input aria-label={aria} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} onBlur={add} style={{ width: "100%", boxSizing: "border-box", border: `1.5px dashed ${INK}55`, borderRadius: 8, padding: "7px 10px", font: `500 13px ${SANS}`, background: "transparent" }} />;
}

// ---- Lesson 1 · Agile team roles and responsibilities -------------------------------------------

/** The Roles and Responsibilities cards handout, in its order. */
const CARDS: [string, string][] = [
  ["sync", "Attend Team Sync meeting"], ["prio", "Prioritize the Team Backlog"], ["retro", "Attend the Retrospective"], ["test", "Test the system"], ["demo", "Demo the system"], ["dev", "Develop the system"],
  ["feedback", "Getting and applying feedback"], ["accept", "Accept requirements"], ["artperf", "Improving ART performance"], ["refine", "Attend backlog refinement"], ["stories", "Create User Stories"], ["facilitate", "Facilitate team events"],
  ["comms", "Communicate with other teams"], ["flow", "Improve flow"], ["quality", "Ensure quality"], ["customer", "Connect with the Customer"], ["imped", "Help remove impediments"], ["plan", "Plan the Iteration"],
  ["coachsync", "Attend Coach Sync meeting"], ["exec", "Execute the Iteration"], ["review", "Attend the Iteration Review"], ["agenda", "Prepare the agenda for Iteration Reviews"], ["pi", "Participate in PI Planning event"], ["cicd", "Continuously integrate and deploy"],
];
/** The Agile Teams solutions key: who has or shares each responsibility (T team, P PO, S Scrum Master). */
const KEY: Record<string, string[]> = {
  dev: ["T"], test: ["T"], cicd: ["T"], demo: ["TP"], stories: ["TP"],
  feedback: ["P"], customer: ["P"], prio: ["P"], accept: ["P"], comms: ["PS"], imped: ["PS"],
  agenda: ["S"], coachsync: ["S"], facilitate: ["S", "TS"],
  pi: ["TPS"], refine: ["TPS"], retro: ["TPS"], review: ["TPS"], exec: ["TPS"], sync: ["TPS"], quality: ["TPS"], plan: ["TPS"], flow: ["TPS"], artperf: ["TPS"],
};
const W = 680, H = 560, RAD = 182;
const CIRCLES = [
  { k: "T", name: "Team / Developers", x: 340, y: 205, col: "#5fa8c9", tint: "#cfe6f1" },
  { k: "P", name: "Product Owner", x: 258, y: 350, col: "#d9a066", tint: "#f5e3cc" },
  { k: "S", name: "Scrum Master / Team Coach", x: 422, y: 350, col: "#5f9a7d", tint: "#d3e9dd" },
];
const REGION_NAMES: Record<string, string> = { T: "Team / Developers", P: "Product Owner", S: "Scrum Master / Team Coach", TP: "Team and Product Owner", TS: "Team and Scrum Master", PS: "Product Owner and Scrum Master", TPS: "All three roles", "": "Outside the circles" };
const REGIONS = ["T", "TP", "TS", "TPS", "P", "PS", "S"];
const regionAt = (x: number, y: number) => CIRCLES.filter((c) => Math.hypot(x - c.x, y - c.y) <= RAD).map((c) => c.k).join("");

const VENN_TOUR: TourStep[] = [
  { target: "tray", title: "Pick a responsibility", text: "These are the 24 cards from the Roles and Responsibilities handout. Tap one to pick it up." },
  { target: "venn", title: "Place it on the diagram", text: "Tap where it belongs: inside one circle if one role has it, in an overlap if the roles share it, in the middle if all three do. Drag a placed card to move it, or drag it off the diagram to send it back.", tryIt: "“Develop the system” → Team / Developers" },
  { target: "list", title: "Read the diagram back", text: "Every region lists its cards, so the group can check the picture before sharing it with the class." },
];

export function SsmVennBoard({ st, op, readOnly, trainer }: BoardProps) {
  const [sel, setSel] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const [showKey, setShowKey] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const at = (id: string) => {
    const v = st["at:" + id] as { x?: number; y?: number } | undefined;
    return v && typeof v.x === "number" && typeof v.y === "number" ? { x: v.x, y: v.y } : null;
  };
  const toSvg = (cx: number, cy: number) => {
    const r = box.current!.getBoundingClientRect();
    return { x: ((cx - r.left) / r.width) * W, y: ((cy - r.top) / r.height) * H };
  };
  const place = (id: string, p: { x: number; y: number } | null) => !readOnly && op({ key: "at:" + id, op: "set", value: p ? { x: Math.round(p.x), y: Math.round(p.y) } : null });
  const placed = CARDS.filter(([id]) => at(id));
  const tray = CARDS.filter(([id]) => !at(id));
  const regionOf = (id: string) => {
    const p = drag?.id === id ? drag : at(id);
    return p ? regionAt(p.x, p.y) : null;
  };
  const matches = placed.filter(([id]) => KEY[id]!.includes(regionOf(id) ?? "")).length;

  const onDown = (id: string) => (e: React.PointerEvent) => {
    if (readOnly) return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setDrag({ id, ...toSvg(e.clientX, e.clientY) });
  };
  const onMove = (e: React.PointerEvent) => drag && setDrag({ ...drag, ...toSvg(e.clientX, e.clientY) });
  const onUp = () => {
    if (!drag) return;
    const inside = drag.x >= 0 && drag.x <= W && drag.y >= 0 && drag.y <= H;
    place(drag.id, inside ? drag : null);
    setDrag(null);
  };

  return (
    <div data-tour-scope="ssm-venn" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <BoardTour id="ssm-venn" title="Agile team roles" steps={VENN_TOUR} />
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ padding: "6px 12px", borderRadius: 99, border: `2px solid ${INK}`, background: "#fffaf0", font: `700 13px ${SANS}` }}>{placed.length} of {CARDS.length} placed</span>
        {showKey ? <span style={{ padding: "6px 12px", borderRadius: 99, border: `2px solid ${INK}`, background: "#cfe8d4", font: `700 13px ${SANS}` }}>{matches} match the key</span> : null}
        <span style={{ flex: 1 }} />
        {trainer ? (
          <button onClick={() => setShowKey(!showKey)} aria-pressed={showKey} style={btn(showKey ? "#ffd37a" : "#fff")}>
            {showKey ? "Hide the key" : "Compare with the key"}
          </button>
        ) : null}
      </div>
      <div data-tour="tray" style={{ display: "flex", flexWrap: "wrap", gap: 6, minHeight: 34 }}>
        {tray.length ? (
          tray.map(([id, t]) => (
            <button key={id} disabled={readOnly} aria-pressed={sel === id} onClick={() => setSel(sel === id ? null : id)} style={{ cursor: readOnly ? "default" : "pointer", padding: "6px 10px", borderRadius: 6, border: `2px solid ${sel === id ? "#c0301d" : "#8b2a1d"}`, background: sel === id ? "#ffd37a" : "#fff", font: `700 12px ${SANS}`, color: INK, boxShadow: sel === id ? `2px 2px 0 ${INK}` : "none", transform: sel === id ? "translateY(-2px)" : "none" }}>
              {t}
            </button>
          ))
        ) : (
          <span style={{ font: `500 13px ${SANS}`, color: "#4d5a52" }}>Every card is on the diagram. Read it back below, then share it with the class.</span>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 3fr) minmax(220px, 2fr)", gap: 14, alignItems: "start" }} className="ssm-venn-grid">
        <div
          data-tour="venn"
          ref={box}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onClick={(e) => {
            if (!sel || readOnly || drag) return;
            place(sel, toSvg(e.clientX, e.clientY));
            setSel(null);
          }}
          style={{ position: "relative", width: "100%", aspectRatio: `${W} / ${H}`, cursor: sel ? "crosshair" : "default", touchAction: "none", background: "#fbfaf6", border: `2px solid ${INK}`, borderRadius: 12 }}
        >
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: "absolute", inset: 0 }} aria-label="Venn diagram of the Team, the Product Owner and the Scrum Master/Team Coach">
            {CIRCLES.map((c) => (
              <circle key={c.k} cx={c.x} cy={c.y} r={RAD} fill={c.col} fillOpacity={0.28} stroke={INK} strokeWidth={2.5} />
            ))}
            {[
              { t: ["TEAM / DEVELOPERS"], x: 340, y: 46, c: "#1f5f7f" },
              { t: ["PRODUCT", "OWNER"], x: 128, y: 470, c: "#8a5420" },
              { t: ["SCRUM MASTER /", "TEAM COACH"], x: 552, y: 470, c: "#2d6249" },
            ].map((l) => (
              <text key={l.t[0]} x={l.x} y={l.y} textAnchor="middle" style={{ font: `800 14px ${SANS}`, letterSpacing: ".06em", fill: l.c }}>
                {l.t.map((line, j) => (
                  <tspan key={line} x={l.x} dy={j ? 17 : 0}>{line}</tspan>
                ))}
              </text>
            ))}
          </svg>
          {CARDS.map(([id, t]) => {
            const p = drag?.id === id ? drag : at(id);
            if (!p) return null;
            const ok = KEY[id]!.includes(regionAt(p.x, p.y));
            return (
              <span
                key={id}
                onPointerDown={onDown(id)}
                onClick={(e) => e.stopPropagation()}
                title={showKey && !ok ? `Key: ${KEY[id]!.map((r) => REGION_NAMES[r]).join(" or ")}` : t}
                style={{ position: "absolute", left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, transform: "translate(-50%, -50%)", maxWidth: 104, padding: "2px 5px", borderRadius: 5, background: "#fff", border: `2px solid ${showKey ? (ok ? "#1f8a4c" : "#d98a1c") : "#8b2a1d"}`, boxShadow: drag?.id === id ? `3px 3px 0 ${INK}` : `1px 1px 0 ${INK}55`, font: `700 10px/1.15 ${SANS}`, color: INK, textAlign: "center", cursor: readOnly ? "default" : "grab", userSelect: "none", zIndex: drag?.id === id ? 3 : 1 }}
              >
                {t}
                {showKey && !ok ? <b style={{ display: "block", color: "#a8590c", fontSize: 9.5 }}>key: {KEY[id]!.map((r) => REGION_NAMES[r]).join(" / ")}</b> : null}
              </span>
            );
          })}
          {sel ? <span style={{ position: "absolute", left: 10, bottom: 8, font: MONO, color: "#c0301d" }}>TAP WHERE “{CARDS.find(([i]) => i === sel)![1].toUpperCase()}” BELONGS</span> : null}
        </div>
        <div data-tour="list" style={{ ...panel, gap: 8 }}>
          {label("Who has or shares it")}
          {REGIONS.map((r) => {
            const here = placed.filter(([id]) => regionOf(id) === r);
            return (
              <div key={r} style={{ borderTop: `1px dashed ${INK}33`, paddingTop: 6 }}>
                <b style={{ font: `800 13px ${SANS}`, color: INK }}>
                  {REGION_NAMES[r]} <span style={{ color: "#4d5a52", fontWeight: 600 }}>· {here.length}</span>
                </b>
                <div style={{ font: `500 12.5px/1.45 ${SANS}`, color: "#33413a" }}>{here.length ? here.map(([, t]) => t).join(" · ") : "–"}</div>
              </div>
            );
          })}
          {showKey ? <p style={{ margin: 0, font: `italic 500 12px/1.4 ${SANS}`, color: "#4d5a52" }}>This activity has no single correct answer: organizations work differently. Use the differences to find where the group needs more on how Agile Teams work together to deliver value.</p> : null}
        </div>
      </div>
    </div>
  );
}

// ---- Lesson 2 · The role of the Scrum Master in SAFe --------------------------------------------

const RESP = [
  { t: "Facilitating PI Planning", c: "#cde0f2" },
  { t: "Supporting iterations", c: "#cfe8d4" },
  { t: "Improving flow", c: "#ffd37a" },
  { t: "Building a high-performing team", c: "#f6b9ae" },
  { t: "Improving ART performance", c: "#d9cdf0" },
];
const LANES: [string, string, string][] = [
  ["day", "Day-to-day actions", "e.g. Check the team’s board before Team Sync"],
  ["fac", "Facilitation techniques", "e.g. Timebox each topic and park the rest"],
  ["coach", "Coaching approaches", "e.g. Ask powerful questions instead of giving answers"],
];

export function SsmRoleBoard({ st, op, readOnly }: BoardProps) {
  const ri = typeof st.resp === "number" ? st.resp : -1;
  const r = RESP[ri];
  const [present, setPresent] = useState(false);
  const [left, setLeft] = useState(120);
  useEffect(() => {
    if (!present) return;
    setLeft(120);
    const t = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [present]);
  const notes = (k: string) => (Array.isArray(st["n:" + k]) ? (st["n:" + k] as { id: string; t: string }[]) : []);
  const C = 2 * Math.PI * 46;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {label("Step 1 · Select one key responsibility of the Scrum Master")}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
        {RESP.map((x, i) => (
          <button key={x.t} disabled={readOnly} aria-pressed={ri === i} onClick={() => op({ key: "resp", op: "set", value: ri === i ? null : i })} style={{ cursor: readOnly ? "default" : "pointer", textAlign: "left", padding: "12px 12px", minHeight: 72, borderRadius: 10, border: `2px solid ${INK}`, background: ri === i ? x.c : "#fff", boxShadow: ri === i ? `3px 3px 0 ${INK}` : "none", transform: ri === i ? "translateY(-2px)" : "none", font: `800 15px/1.2 Syne, ${SANS}`, color: INK, opacity: ri >= 0 && ri !== i ? 0.55 : 1 }}>
            {x.t}
          </button>
        ))}
      </div>
      {label("Step 2 · The activities and practices a skilled Scrum Master uses")}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
        {LANES.map(([k, t, ph]) => (
          <div key={k} style={{ ...panel, background: r ? r.c + "55" : "#fff" }}>
            <b style={{ font: `800 15px Syne, ${SANS}` }}>{t}</b>
            {notes(k).map((n, i) => (
              <div key={n.id} style={{ position: "relative", background: "#fffbe6", border: `1.5px solid ${INK}`, borderRadius: 4, padding: "8px 26px 8px 10px", font: `500 13.5px/1.35 ${SANS}`, transform: `rotate(${((i * 7) % 3) - 1}deg)`, boxShadow: `2px 2px 0 ${INK}22` }}>
                {n.t}
                {!readOnly ? <button aria-label={`Remove ${n.t}`} onClick={() => op({ key: "n:" + k, op: "remove", id: n.id })} style={{ all: "unset", cursor: "pointer", position: "absolute", right: 7, top: 4, color: "#b4235f", font: `800 14px ${SANS}` }}>×</button> : null}
              </div>
            ))}
            {!readOnly ? <AddLine aria={`Add to ${t}`} placeholder={ph} onAdd={(v) => op({ key: "n:" + k, op: "push", value: { t: v } })} /> : null}
          </div>
        ))}
      </div>
      {label("Step 3 · Your two-minute overview")}
      <div style={{ ...panel }}>
        <Note k="ov" st={st} op={op} readOnly={readOnly} rows={4} aria="Two-minute overview" placeholder="How do these practices help the team, the ART, and the organization achieve better outcomes?" />
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button onClick={() => setPresent(true)} disabled={!r} style={btn("#ffb627")}>▶ Present it in two minutes</button>
          {!r ? <span style={{ font: `500 12.5px ${SANS}`, color: "#4d5a52" }}>Select a responsibility first.</span> : null}
        </div>
      </div>
      {present && r ? (
        <div role="dialog" aria-label="Two-minute overview" style={{ position: "fixed", inset: 0, zIndex: 50, background: "#0d1815ee", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ ...panel, maxWidth: 980, width: "100%", maxHeight: "90vh", overflow: "auto", background: r.c, gap: 16, padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <svg width="104" height="104" viewBox="0 0 104 104" role="img" aria-label={`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left`}>
                <circle cx="52" cy="52" r="46" fill="#fff" stroke={`${INK}22`} strokeWidth="8" />
                <circle cx="52" cy="52" r="46" fill="none" stroke={left > 20 ? INK : "#c0301d"} strokeWidth="8" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - left / 120)} transform="rotate(-90 52 52)" style={{ transition: "stroke-dashoffset 1s linear" }} />
                <text x="52" y="60" textAnchor="middle" style={{ font: `800 24px ${SANS}`, fill: left > 20 ? INK : "#c0301d" }}>{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</text>
              </svg>
              <div style={{ flex: 1 }}>
                {label("The Scrum Master in SAFe")}
                <h2 style={{ margin: "4px 0 0", font: `800 34px/1.1 Syne, ${SANS}` }}>{r.t}</h2>
              </div>
              <button onClick={() => setPresent(false)} style={btn()}>Close</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              {LANES.map(([k, t]) => (
                <div key={k} style={{ background: "#fff", border: `2px solid ${INK}`, borderRadius: 10, padding: 12 }}>
                  <b style={{ font: `800 16px Syne, ${SANS}` }}>{t}</b>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18, font: `500 16px/1.45 ${SANS}` }}>{notes(k).length ? notes(k).map((n) => <li key={n.id}>{n.t}</li>) : <li style={{ color: "#4d5a52" }}>–</li>}</ul>
                </div>
              ))}
            </div>
            {str(st.ov) ? <p style={{ margin: 0, font: `600 19px/1.45 ${SANS}`, background: "#fff", border: `2px solid ${INK}`, borderRadius: 10, padding: 14 }}>{str(st.ov)}</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

// ---- Lesson 4 · Iteration Planning ----------------------------------------------------------------

/** The team backlog of the group template, with the Acceptance Criteria for Product Owners Only handout. */
const ITEMS: { t: string; req: boolean; ac: string[] }[] = [
  { t: "Estimate the number of slides in the course.", req: true, ac: ["In order to be accepted as an “estimate,” two people must independently come up with a count and their numbers must be within 25% of each other"] },
  { t: "Calculate how tall your Scrum team is when each member is stacked vertically.", req: true, ac: ["The height of the Product Owner is included", "The calculation only needs to be done by one person, and we can trust people's answers when we ask them their height (no measuring required)"] },
  { t: "Create a list of all the team members’ names, and their children’s names, in reverse alphabetical order.", req: true, ac: ["Be sure to include the Product Owner", "Reverse alphabetical order should be determined by surname and then first name"] },
  { t: "Calculate the square root of 54,289 without a calculator (or computer, phone, or any other electronic aid).", req: false, ac: ["One person calculates the square root by hand, and then another person validates the results using a calculator (or computer). The numbers must match", "The person doing the calculation must show you the hand-written final answer and the calculated answer"] },
  { t: "Add the following numbers with a calculator (or computer) and be certain the answer is correct: 1, 2, 3, 5, 8, 13, 20, 40, 100", req: false, ac: ["Two people independently add the numbers using a calculator", "The numbers must match"] },
  { t: "Accurately count the number of slides in the course workbook.", req: false, ac: ["“Accurately” means that two people need to independently come up with a count and their numbers must be within 10% of each other"] },
  { t: "Introduce yourself to every person on your Scrum team and write down their children’s names.", req: false, ac: ["The Product Owner is shown the list of children’s names", "The names of the Product Owner’s children must be included"] },
  { t: "Have AI write a poem about PI Planning, then have your team decide if it accurately captures this event.", req: false, ac: ["As a team, identify at least three specific things about PI Planning referenced in the poem (e.g., an artifact, a role, an outcome).", "As a team, decide if each one is accurate or inaccurate (no split decisions).", "The Product Owner must review the team's list and sign off that it's fair before the item is marked done."] },
  { t: "Write a program, without Excel, that accepts 10 numbers from a user and displays the total as each number is entered.", req: false, ac: ["One team member demonstrates the results of the program, while another team member has a calculator. Each person enters the same number at the same time to add them. The numbers from the program and calculator must match each time"] },
  { t: "Calculate the distance between the two members of the team who live farthest apart.", req: false, ac: ["The location of all the team members must be presented to the PO and the two team members that are farthest apart must be clearly shown", "The result must be in kilometers (rounded to the nearest kilometer)"] },
  { t: "Calculate the total number of letters in everyone’s name on the team.", req: false, ac: ["Includes middle names", "The Product Owner’s name should be included", "The Product Owner is shown the letters for each name as well as the total"] },
  { t: "Have AI write a job posting for a Scrum Master role, then as a team, decide what it got right and wrong about role.", req: false, ac: ["As a team, list at least three responsibilities the posting got right and at least two it got wrong or left out.", "Each item on the list must be backed by something from the course material (not just opinion).", "The Product Owner must review and agree with the list before the item is marked done."] },
  { t: "Estimate the number of words in the workbook without using an automated word count.", req: false, ac: ["Two people need to independently come up with a count and their numbers must be within 25% of each other"] },
  { t: "Estimate the snowfall in Oulu, Finland this winter in centimeters.", req: false, ac: ["The average of the last three years is used, based on an internet search or other third-party source"] },
];
/** The Estimating Poker cards handout. */
const POKER = ["0", "1", "2", "3", "5", "8", "13", "20", "40", "100", "∞", "?"];

const ITER_TOUR: TourStep[] = [
  { target: "roles", title: "Pick your roles", text: "Select a Scrum Master for your team, who facilitates this Iteration Planning. One person plays the Product Owner." },
  { target: "cap", title: "Set the capacity", text: "Agree how many points the team can take on in this iteration. The meter compares it with what you plan." },
  { target: "items", title: "Size and plan", text: "Size each backlog item with the Estimating Poker values, then tap “Plan it” for what the team commits to. Required items must be in." },
  { target: "po", title: "Only the Product Owner looks here", text: "The acceptance criteria are on the Product Owners Only handout. The team asks the PO; the PO opens them on their own screen and answers." },
];

export function SsmIterationBoard({ st, op, readOnly, trainer }: BoardProps) {
  const [poView, setPoView] = useState(false);
  const cap = typeof st.cap === "number" ? st.cap : 0;
  const size = (i: number) => str(st["sz:" + i]);
  const inPlan = (i: number) => st["in:" + i] === true;
  const pts = (i: number) => (/^\d+$/.test(size(i)) ? Number(size(i)) : 0);
  const load = ITEMS.reduce((a, _, i) => a + (inPlan(i) ? pts(i) : 0), 0);
  const missingReq = ITEMS.map((x, i) => (x.req && !inPlan(i) ? i + 1 : 0)).filter(Boolean);
  const unsized = ITEMS.map((_, i) => (inPlan(i) && !pts(i) ? i + 1 : 0)).filter(Boolean);
  const over = cap > 0 && load > cap;
  const done = ITEMS.filter((_, i) => st["ok:" + i] === true).length;
  const pct = cap > 0 ? Math.min(100, (load / cap) * 100) : 0;
  const nameInput = (k: string, ph: string) => <input aria-label={ph} defaultValue={str(st[k])} key={k + ":" + str(st[k])} disabled={readOnly} placeholder={ph} onBlur={(e) => e.target.value.trim() !== str(st[k]) && op({ key: k, op: "set", value: e.target.value.trim() || null })} style={{ border: "none", borderBottom: `1.5px dashed ${INK}55`, background: "transparent", font: `700 15px ${SANS}`, padding: "2px 0", minWidth: 0, width: "100%" }} />;
  return (
    <div data-tour-scope="ssm-iter" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <BoardTour id="ssm-iter" title="Iteration Planning" steps={ITER_TOUR} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 10 }}>
        <div data-tour="roles" style={{ ...panel, background: "#d3e9dd" }}>
          {label("Scrum Master · facilitates")}
          {nameInput("sm", "Who is your Scrum Master?")}
          {label("Product Owner · accepts")}
          {nameInput("po", "Who plays the Product Owner?")}
        </div>
        <div data-tour="cap" style={{ ...panel, background: over ? "#f6b9ae" : "#fffaf0" }}>
          {label("Capacity and load")}
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, font: `800 30px ${SANS}` }}>
            {load}
            <span style={{ font: `600 15px ${SANS}`, color: "#4d5a52" }}>of</span>
            <input aria-label="Capacity in points" type="number" min={0} disabled={readOnly} defaultValue={cap || ""} key={"cap:" + cap} placeholder="–" onBlur={(e) => op({ key: "cap", op: "set", value: e.target.value ? Math.max(0, Number(e.target.value)) : null })} style={{ width: 76, font: `800 28px ${SANS}`, border: "none", borderBottom: `2px dashed ${INK}66`, background: "transparent" }} />
            <span style={{ font: `600 15px ${SANS}`, color: "#4d5a52" }}>points</span>
          </div>
          <div style={{ height: 12, borderRadius: 99, border: `2px solid ${INK}`, background: "#fff", overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", background: over ? "#c0301d" : pct > 85 ? "#d98a1c" : "#2e8b57", transition: "width .3s" }} />
          </div>
          <span style={{ font: `600 12.5px/1.4 ${SANS}`, color: over ? "#8f1d10" : "#33413a" }}>
            {!cap ? "Set the team’s capacity for the iteration." : over ? `Over capacity by ${load - cap} point${load - cap === 1 ? "" : "s"}: take something out or split it.` : cap - load === 1 ? "1 point left." : `${cap - load} points left.`}
          </span>
        </div>
        <div style={{ ...panel, background: missingReq.length || unsized.length ? "#ffe9b8" : "#cfe8d4" }}>
          {label("Ready to commit?")}
          <span style={{ font: `600 13.5px/1.45 ${SANS}` }}>{missingReq.length ? `Required items not in the plan: ${missingReq.join(", ")}.` : "All three required items are in the plan."}</span>
          <span style={{ font: `600 13.5px/1.45 ${SANS}` }}>{unsized.length ? `Planned but not sized: ${unsized.join(", ")}.` : "Every planned item is sized."}</span>
          <span style={{ font: `600 13.5px/1.45 ${SANS}` }}>{done} accepted by the Product Owner.</span>
        </div>
      </div>
      <div data-tour="po" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", padding: "8px 12px", border: `2px dashed #8f1d10`, borderRadius: 10, background: poView ? "#fde3dc" : "#fff" }}>
        <b style={{ font: `800 13px ${SANS}`, color: "#8f1d10" }}>ACCEPTANCE CRITERIA · PRODUCT OWNERS ONLY</b>
        <span style={{ font: `500 12.5px ${SANS}`, color: "#4d5a52", flex: 1, minWidth: 200 }}>{poView ? "Shown on this screen only. The team asks you; you answer." : "The team asks the Product Owner. Only the PO opens them, on their own screen."}</span>
        <button onClick={() => setPoView(!poView)} aria-pressed={poView} style={btn(poView ? "#ffd37a" : "#fff")}>{poView ? "Hide the criteria" : trainer ? "Show the criteria" : "I’m the Product Owner"}</button>
      </div>
      <div data-tour="items" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {ITEMS.map((x, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "34px 86px minmax(0, 1fr) auto", gap: 10, alignItems: "start", padding: "8px 10px", borderRadius: 10, border: `2px solid ${inPlan(i) ? INK : INK + "33"}`, background: inPlan(i) ? "#eef6ff" : "#fff", boxShadow: inPlan(i) ? `2px 2px 0 ${INK}` : "none" }}>
            <b style={{ font: `800 18px Syne, ${SANS}`, textAlign: "center", paddingTop: 2 }}>{i + 1}</b>
            <select aria-label={`Size of item ${i + 1}`} disabled={readOnly} value={size(i)} onChange={(e) => op({ key: "sz:" + i, op: "set", value: e.target.value || null })} style={{ font: `800 14px ${SANS}`, padding: "4px 6px", borderRadius: 8, border: `2px solid ${INK}`, background: size(i) ? "#ffd37a" : "#fff" }}>
              <option value="">Size</option>
              {POKER.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            <div style={{ minWidth: 0 }}>
              <div style={{ font: `600 14px/1.4 ${SANS}`, color: INK }}>
                {x.req ? <span style={{ marginRight: 6, padding: "1px 6px", borderRadius: 99, background: INK, color: "#fff", font: `700 10.5px ${SANS}` }}>REQUIRED</span> : null}
                {x.t}
              </div>
              {poView ? (
                <ul style={{ margin: "6px 0 0", padding: "6px 10px 6px 26px", background: "#fde3dc", borderRadius: 8, font: `500 12.5px/1.4 ${SANS}`, color: "#5c1a10" }}>
                  {x.ac.map((a) => <li key={a}>{a}</li>)}
                </ul>
              ) : null}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "stretch" }}>
              <button disabled={readOnly} aria-pressed={inPlan(i)} onClick={() => op({ key: "in:" + i, op: "set", value: inPlan(i) ? null : true })} style={{ ...btn(inPlan(i) ? "#2e8b57" : "#fff"), color: inPlan(i) ? "#fff" : INK, padding: "4px 10px" }}>{inPlan(i) ? "✓ Planned" : "Plan it"}</button>
              {inPlan(i) ? <button disabled={readOnly} aria-pressed={st["ok:" + i] === true} onClick={() => op({ key: "ok:" + i, op: "set", value: st["ok:" + i] === true ? null : true })} title="The Product Owner accepts it against the acceptance criteria" style={{ ...btn(st["ok:" + i] === true ? "#ffd37a" : "#fff"), padding: "3px 8px", font: `700 11px ${SANS}` }}>{st["ok:" + i] === true ? "★ Accepted" : "PO accepts"}</button> : null}
            </div>
          </div>
        ))}
      </div>
      <div style={{ ...panel }}>
        {label("Iteration plan outline")}
        <Note k="plan" st={st} op={op} readOnly={readOnly} rows={5} aria="Iteration plan outline" placeholder="Iteration goal, who does what, in which order, and how you will know each item is done…" />
      </div>
    </div>
  );
}

// ---- Lesson 4 · WIP improvement opportunities -----------------------------------------------------

const COLS = ["Funnel", "Defining", "Ready", "Building", "Integrating & Testing", "Validating", "Done"];
/** Where each story is on the course's board. */
const START: Record<number, number> = {
  30: 0, 29: 0, 27: 0, 31: 0, 28: 0, 34: 0, 32: 0, 35: 0, 33: 0,
  25: 1, 24: 1, 26: 1,
  22: 2, 21: 2, 20: 2, 23: 2,
  18: 3, 16: 3, 19: 3, 17: 3,
  11: 4, 10: 4, 12: 4, 13: 4, 15: 4, 14: 4,
  8: 5, 6: 5, 9: 5, 7: 5,
  5: 6, 4: 6, 2: 6, 3: 6, 1: 6,
};
const LIMIT_COL = 4, LIMIT = 6;
const SCEN = [
  { k: "none", t: "No WIP constraint", q: "There is no WIP constraint?" },
  { k: "six", t: "Six-story WIP constraint", q: "A six-story WIP constraint is in place?" },
];

export function SsmWipBoard({ st, op, readOnly }: BoardProps) {
  const [sc, setSc] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const S = SCEN[sc]!;
  const pos = useMemo(() => ({ ...START, ...((st["wip:" + S.k] as Record<number, number> | undefined) ?? {}) }), [st, S.k]);
  const ids = Object.keys(START).map(Number);
  const inCol = (c: number) => ids.filter((n) => pos[n] === c);
  const limited = S.k === "six";
  const total = ids.filter((n) => pos[n]! >= 1 && pos[n]! <= 5).length;
  const move = (n: number, c: number) => {
    if (readOnly) return;
    op({ key: "wip:" + S.k, op: "set", value: { ...((st["wip:" + S.k] as object | undefined) ?? {}), [n]: c } });
    setSel(null);
  };
  const reset = () => !readOnly && op({ key: "wip:" + S.k, op: "set", value: null });
  const overLimit = limited && inCol(LIMIT_COL).length > LIMIT;
  const startedNew = ids.filter((n) => START[n]! <= 2 && pos[n]! >= 3).length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 0, alignSelf: "flex-start", border: `2px solid ${INK}`, borderRadius: 10, overflow: "hidden" }} role="tablist" aria-label="Scenario">
        {SCEN.map((x, i) => (
          <button key={x.k} role="tab" aria-selected={sc === i} onClick={() => (setSc(i), setSel(null))} style={{ all: "unset", cursor: "pointer", padding: "8px 16px", background: sc === i ? INK : "#fff", color: sc === i ? "#fff" : INK, font: `700 13px ${SANS}` }}>
            {x.t}
          </button>
        ))}
      </div>
      <div style={{ padding: "10px 14px", borderRadius: 10, background: "#47807e", color: "#fff", font: `700 16px/1.35 ${SANS}` }}>
        Scenario: You’re a developer. You just finished story 16. What would you do if: {S.q.replace(/\?$/, "")}?
      </div>
      <div style={{ ...panel, padding: 12, overflowX: "auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${COLS.length}, minmax(112px, 1fr))`, minWidth: 800 }}>
          {COLS.map((c, ci) => {
            const here = inCol(ci), full = limited && ci === LIMIT_COL;
            const bad = full && here.length > LIMIT;
            return (
              <div
                key={c}
                onClick={() => sel !== null && move(sel, ci)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const n = Number(e.dataTransfer.getData("text/plain"));
                  if (n) move(n, ci);
                }}
                style={{ borderLeft: `3px solid #8a8a8a`, borderRight: ci === COLS.length - 1 ? `3px solid #8a8a8a` : "none", minHeight: 300, display: "flex", flexDirection: "column", cursor: sel !== null ? "copy" : "default", background: bad ? "#fde3dc" : sel !== null ? "#fffaf0" : "transparent" }}
              >
                <div style={{ height: 22, textAlign: "center", font: `800 12px ${SANS}`, color: "#a8241a" }}>{full ? `WIP Limit: ${LIMIT}` : ""}</div>
                <div style={{ textAlign: "center", padding: "4px 4px 8px", borderBottom: `3px solid #8a8a8a`, font: `700 13.5px/1.15 ${SANS}`, color: "#33413a", minHeight: 36, flexWrap: "wrap", gap: "0 4px", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                  {c} <span style={{ color: bad ? "#a8241a" : "#8a8a8a", fontWeight: 600 }}>{here.length}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 8, alignContent: "flex-start" }}>
                  {here.map((n) => (
                    <button
                      key={n}
                      draggable={!readOnly}
                      onDragStart={(e) => e.dataTransfer.setData("text/plain", String(n))}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!readOnly) setSel(sel === n ? null : n);
                      }}
                      aria-pressed={sel === n}
                      aria-label={`Story ${n} in ${c}`}
                      style={{ position: "relative", width: 40, height: 40, padding: 0, border: `2px solid ${sel === n ? INK : "#a3b52a"}`, background: n === 16 ? "#ffd37a" : "#d6e26b", font: `700 12px ${SANS}`, color: INK, cursor: readOnly ? "default" : "grab", clipPath: "polygon(0 0, 100% 0, 100% 72%, 72% 100%, 0 100%)", boxShadow: sel === n ? `0 0 0 3px #c0301d` : "none", transform: sel === n ? "scale(1.1)" : "none" }}
                    >
                      {n}
                      {n === 16 ? <i style={{ position: "absolute", top: -2, right: 1, fontStyle: "normal", fontSize: 11 }}>★</i> : null}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ marginLeft: `${100 / COLS.length}%`, marginRight: `${100 / COLS.length}%`, minWidth: 0, textAlign: "center", borderTop: `2px dashed #8a8a8a`, paddingTop: 6, font: `500 17px ${SANS}`, color: "#33413a" }}>
          ◂ Total WIP: <b>{total}</b> ▸
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ font: `600 13px/1.4 ${SANS}`, color: overLimit ? "#8f1d10" : "#33413a", flex: 1, minWidth: 220 }}>
          {sel !== null ? `Story ${sel} is picked up: tap the column it moves to.` : overLimit ? `Integrating & Testing holds ${inCol(LIMIT_COL).length} stories, over the limit of ${LIMIT}. What would you do before pulling more work?` : startedNew ? `${startedNew} new ${startedNew === 1 ? "story was" : "stories were"} started. Total WIP is ${total}.` : "Tap a story (★ is story 16, the one you just finished), then tap the column it moves to. Or drag it."}
        </span>
        <button onClick={reset} disabled={readOnly} style={btn()}>Reset this board</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(180px, 1fr) 2fr", border: `2px solid ${INK}`, borderRadius: 10, overflow: "hidden" }}>
        {SCEN.map((x, i) => (
          <div key={x.k} style={{ display: "contents" }}>
            <b style={{ padding: 12, background: i ? "#e6ecec" : "#cdd7d7", font: `800 15px/1.3 ${SANS}`, color: "#12403f", borderTop: i ? `1px solid ${INK}33` : "none" }}>{x.q}</b>
            <div style={{ padding: 8, background: i ? "#f3f6f6" : "#e6ecec", borderTop: i ? `1px solid ${INK}33` : "none" }}>
              <Note k={"ans:" + x.k} st={st} op={op} readOnly={readOnly} rows={3} aria={x.q} placeholder="What you would do, and why…" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export const SSM_KINDS = new Set(["ssm-venn", "ssm-role", "ssm-iter", "ssm-wip"]);
const BOARDS: Record<string, (p: BoardProps) => ReactNode> = { "ssm-venn": SsmVennBoard, "ssm-role": SsmRoleBoard, "ssm-iter": SsmIterationBoard, "ssm-wip": SsmWipBoard };
export function SsmBoard(props: BoardProps & { kind: string }) {
  const B = BOARDS[props.kind] ?? SsmVennBoard;
  return <B {...props} />;
}
