"use client";

// Purpose-built exercise boards (an activity's `board`): each keeps what people add in its frame's
// shared state, one change at a time (push, update, remove, set), so a whole class can add at once.

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { STUDIO_KINDS } from "@/components/studio-model";
import { LSA_KINDS } from "@/components/studio-model-lsa";
import { RTE_KINDS } from "@/components/studio-model-rte";
import { POPM_KINDS, PopmBoard } from "@/components/popm-boards";
import { SSM_KINDS, SsmBoard } from "@/components/ssm-boards";
import { SASM_KINDS, SasmBoard } from "@/components/sasm-boards";
import { APM_KINDS, ApmBoard } from "@/components/apm-boards";
import type React from "react";
import { applyStateOp, type Board, type Frame, type StateOp } from "@trainyard/core";
import { api, type ApiFailure } from "@/lib/api";

export type Op = (change: StateOp) => void;
export interface BoardProps {
  board: Board;
  frame: Frame;
  config: Record<string, unknown>;
  st: Record<string, unknown>;
  op: Op;
  readOnly: boolean;
  trainer: boolean;
  /** The team this person works in (their table), also on a class-wide exercise; null when the class has no teams. */
  team?: string | null;
}

/** The frame's state with this person's changes applied at once, saved one by one. */
export function useFrameState(board: Board, frame: Frame, onChanged: () => void, onError: (m: string) => void): [Record<string, unknown>, Op] {
  const [st, setSt] = useState<Record<string, unknown>>(() => structuredClone(frame.state ?? {}));
  const pending = useRef(0);
  useEffect(() => {
    if (!pending.current) setSt(structuredClone(frame.state ?? {}));
  }, [frame.state]);
  const op: Op = (change) => {
    setSt((s) => {
      const next = structuredClone(s);
      applyStateOp(next, change, () => `tmp${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`);
      return next;
    });
    pending.current += 1;
    api("PUT", `/v1/boards/${encodeURIComponent(board.id)}/frames/${encodeURIComponent(frame.id)}/state`, change)
      .catch((e: ApiFailure) => onError(e.message))
      .finally(() => {
        pending.current -= 1;
        if (!pending.current) onChanged();
      });
  };
  return [st, op];
}

export interface Sticky {
  id: string;
  text: string;
  [k: string]: unknown;
}
export const list = <T = Sticky,>(st: Record<string, unknown>, key: string): T[] => (Array.isArray(st[key]) ? (st[key] as T[]) : []);
export const STICKY_COLORS = ["#ffd37a", "#f6b9ae", "#cfe8d4", "#cde0f2"];

/** A lane of stickies: add with Enter, click one to edit it, × removes it. */
export function StickyLane({ st, op, k, readOnly, color, placeholder = "+ sticky, press Enter", compact, votes }: { st: Record<string, unknown>; op: Op; k: string; readOnly: boolean; color?: string; placeholder?: string; compact?: boolean; votes?: boolean }) {
  const items = list(st, k);
  const [over, setOver] = useState(false);
  // A sticky dragged here from another lane moves: it leaves that lane and joins this one.
  const drop = (e: React.DragEvent) => {
    e.preventDefault();
    setOver(false);
    const raw = e.dataTransfer.getData("application/x-trainyard-sticky");
    if (!raw || readOnly) return;
    const from = JSON.parse(raw) as { key: string; item: Sticky };
    if (from.key === k) return;
    const { id, ...rest } = from.item;
    op({ key: from.key, op: "remove", id });
    op({ key: k, op: "push", value: rest });
  };
  const [draft, setDraft] = useState("");
  const [edit, setEdit] = useState<{ id: string; text: string } | null>(null);
  const add = () => {
    const text = draft.trim();
    if (!text) return;
    op({ key: k, op: "push", value: { text } });
    setDraft("");
  };
  return (
    <div className={`ex-lane${compact ? " compact" : ""}${over ? " over" : ""}`} onDragOver={(e) => (readOnly ? null : (e.preventDefault(), setOver(true)))} onDragLeave={() => setOver(false)} onDrop={drop}>
      <div className="ex-stickies">
        {items.map((s, i) =>
          edit?.id === s.id ? (
            <textarea
              key={s.id}
              className="ex-sticky editing"
              autoFocus
              value={edit.text}
              style={{ background: color ?? STICKY_COLORS[i % STICKY_COLORS.length] }}
              onChange={(e) => setEdit({ id: s.id, text: e.target.value })}
              onBlur={() => (edit.text.trim() && edit.text !== s.text ? op({ key: k, op: "update", id: s.id, value: { text: edit.text.trim() } }) : null, setEdit(null))}
              onKeyDown={(e) => (e.key === "Enter" && !e.shiftKey ? (e.preventDefault(), (e.target as HTMLTextAreaElement).blur()) : e.key === "Escape" ? setEdit(null) : null)}
            />
          ) : (
            <div key={s.id} className="ex-sticky" draggable={!readOnly} onDragStart={(e) => e.dataTransfer.setData("application/x-trainyard-sticky", JSON.stringify({ key: k, item: s }))} style={{ background: color ?? STICKY_COLORS[i % STICKY_COLORS.length] }} onClick={() => !readOnly && setEdit({ id: s.id, text: s.text })}>
              {s.text}
              {votes ? (
                <button
                  className="ex-votes"
                  disabled={readOnly}
                  title="Click to add a dot, right-click to take one off"
                  onClick={(e) => (e.stopPropagation(), op({ key: k, op: "update", id: s.id, value: { votes: Number(s.votes ?? 0) + 1 } }))}
                  onContextMenu={(e) => (e.preventDefault(), e.stopPropagation(), Number(s.votes ?? 0) > 0 ? op({ key: k, op: "update", id: s.id, value: { votes: Number(s.votes ?? 0) - 1 } }) : null)}
                >
                  ● {Number(s.votes ?? 0)}
                </button>
              ) : null}
              {!readOnly ? (
                <button className="ex-x" aria-label="Remove" onClick={(e) => (e.stopPropagation(), op({ key: k, op: "remove", id: s.id }))}>
                  ×
                </button>
              ) : null}
            </div>
          ),
        )}
      </div>
      {!readOnly ? <input className="ex-add" value={draft} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} onBlur={add} onKeyDown={(e) => e.key === "Enter" && add()} aria-label={placeholder} /> : null}
    </div>
  );
}

/** A coloured header strip over a box, as the design's question cards and templates draw them. */
export function BoxHead({ children, tint }: { children: ReactNode; tint?: string }) {
  return (
    <div className="ex-head" style={tint ? { background: tint } : undefined}>
      {children}
    </div>
  );
}

interface LaneSpec {
  title: string;
  examples?: string[];
  hint?: string;
}

/**
 * Questions, each with its own lane of stickies. `layout`: "cards" (default), "grid" (large
 * panels, 2×2 or 3 across), "rows" (a template: the heading on the left, notes on the right).
 * `select` puts a choice at the top (e.g. which ART event) with its own notes per option.
 */
export function LanesBoard({ config, st, op, readOnly }: BoardProps) {
  const lanes = (config.lanes as LaneSpec[] | undefined) ?? [];
  const layout = (config.layout as string | undefined) ?? "cards";
  const select = config.select as { label: string; options: string[] } | undefined;
  const intro = config.intro as string | undefined;
  const heading = config.heading as { label: string; placeholder?: string } | undefined;
  const examples = config.examples as string[] | undefined;
  const chosen = select ? ((st.select as string | undefined) ?? "") : "";
  const prefix = select ? `lane:${chosen}:` : "lane:";
  const cols = (config.cols as number | undefined) ?? (layout === "grid" ? (lanes.length === 3 ? 3 : 2) : undefined);
  return (
    <div className="ex-board">
      {intro ? <div className={`ex-intro${config.introStyle === "scenario" ? " scenario" : ""}`}>{intro}</div> : null}
      {heading ? <HeadingInput label={heading.label} placeholder={heading.placeholder} st={st} op={op} readOnly={readOnly} /> : null}
      {examples?.length ? (
        <div className="ex-examples">
          <span className="ex-mono">Examples</span>
          {examples.map((e) => (
            <span key={e} className="ex-chip">
              {e}
            </span>
          ))}
        </div>
      ) : null}
      {select ? (
        <label className="ex-select">
          <span className="ex-mono">{select.label}</span>
          <select value={chosen} disabled={readOnly} onChange={(e) => op({ key: "select", op: "set", value: e.target.value || null })}>
            <option value="">Choose…</option>
            {select.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      ) : null}
      {select && !chosen ? (
        <p className="faint" style={{ margin: 0 }}>
          Choose one above to start.
        </p>
      ) : layout === "rows" ? (
        <div className="ex-rows">
          {lanes.map((l, i) => (
            <div key={l.title} className="ex-row">
              <div className="ex-row-head">
                {l.title}
                {l.examples?.length ? <div className="ex-row-example">{l.examples.join("\n")}</div> : null}
              </div>
              <StickyLane st={st} op={op} k={`${prefix}${i}`} readOnly={readOnly} placeholder={l.hint ?? "+ note, press Enter"} compact />
            </div>
          ))}
        </div>
      ) : (
        <div className={`ex-cards ${layout}`} style={cols ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined}>
          {lanes.map((l, i) => (
            <section key={l.title} className="ex-card">
              <BoxHead tint={STICKY_COLORS[i % STICKY_COLORS.length]}>{l.title}</BoxHead>
              {l.examples?.length ? (
                <div className="ex-card-examples">
                  {l.examples.map((e) => (
                    <span key={e} className="ex-chip">
                      {e}
                    </span>
                  ))}
                </div>
              ) : null}
              <StickyLane st={st} op={op} k={`${prefix}${i}`} readOnly={readOnly} />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

interface MatrixRow {
  title: string;
  /** The row's own text is written by the group (e.g. a PI outcome and its key results). */
  editable?: boolean;
  placeholder?: string;
  /** A tinted band, e.g. the ART milestones row. */
  band?: boolean;
}

/**
 * A grid template: rows down the side, columns across, stickies in every cell. `types` gives the
 * stickies a kind to pick before adding (e.g. the four milestone kinds of a PI Outcome Planning
 * board), drawn as a coloured diamond with the kind's outline; `examples` shows the template's own
 * items in a cell ("row.col") until the group adds theirs.
 */
export function MatrixBoard({ config, st, op, readOnly }: BoardProps) {
  const rows = (config.rows as MatrixRow[] | undefined) ?? [];
  const cols = (config.cols as string[] | undefined) ?? [];
  const corner = (config.corner as string | undefined) ?? "";
  const types = (config.types as [string, string][] | undefined) ?? [];
  const examples = (config.examples as Record<string, string[]> | undefined) ?? {};
  const intro = config.intro as string | undefined;
  const [type, setType] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const add = (k: string) => {
    const text = (drafts[k] ?? "").trim();
    if (!text) return;
    op({ key: k, op: "push", value: { text, ...(types.length ? { type } : {}) } });
    setDrafts((d) => ({ ...d, [k]: "" }));
  };
  return (
    <div className="ex-board">
      {intro ? <div className="ex-intro">{intro}</div> : null}
      {types.length ? (
        <div className="ex-examples" role="radiogroup" aria-label="Kind of item to add">
          <span className="ex-mono">Add as</span>
          {types.map(([name, color], i) => (
            <button key={name} role="radio" aria-checked={type === i} className={`ex-chip pick${type === i ? " on" : ""}`} disabled={readOnly} onClick={() => setType(i)}>
              <span className="ex-diamond" style={{ background: color }} /> {name}
            </button>
          ))}
        </div>
      ) : null}
      <div className="ex-matrix-wrap">
        <div className="ex-matrix" style={{ gridTemplateColumns: `minmax(200px, 1.5fr) repeat(${cols.length}, minmax(130px, 1fr))` }}>
          <div className="ex-matrix-head">{corner}</div>
          {cols.map((c) => (
            <div key={c} className="ex-matrix-head">
              {c}
            </div>
          ))}
          {rows.map((r, ri) => (
            <div key={ri} style={{ display: "contents" }}>
              <div className={`ex-matrix-row${r.band ? " band" : ""}`}>
                <b>{r.title}</b>
                {r.editable ? <RowText k={`rh:${ri}`} placeholder={r.placeholder} st={st} op={op} readOnly={readOnly} /> : null}
              </div>
              {cols.map((c, ci) => {
                const k = `cell:${ri}.${ci}`, items = list<Sticky & { type?: number }>(st, k), ex = examples[`${ri}.${ci}`];
                return (
                  <div key={c} className={`ex-matrix-cell${r.band ? " band" : ""}`}>
                    {items.map((x) => {
                      const t = typeof x.type === "number" ? types[x.type] : undefined;
                      return (
                        <span key={x.id} className="ex-matrix-item" style={t ? { borderColor: t[1] } : undefined}>
                          {t ? <span className="ex-diamond" style={{ background: t[1] }} title={t[0]} /> : null}
                          <span>{x.text}</span>
                          {!readOnly ? (
                            <button className="ex-x" aria-label="Remove" onClick={() => op({ key: k, op: "remove", id: x.id })}>
                              ×
                            </button>
                          ) : null}
                        </span>
                      );
                    })}
                    {!items.length && ex?.length ? <div className="ex-row-example">{ex.map((e) => `• ${e}`).join("\n")}</div> : null}
                    {!readOnly ? <input className="ex-add" value={drafts[k] ?? ""} placeholder="+ add, Enter" aria-label={`${r.title}, ${c}`} onChange={(e) => setDrafts((d) => ({ ...d, [k]: e.target.value }))} onBlur={() => add(k)} onKeyDown={(e) => e.key === "Enter" && add(k)} /> : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A row's own text in a grid template, saved when the field is left. */
function RowText({ k, placeholder, st, op, readOnly }: { k: string; placeholder?: string | undefined; st: Record<string, unknown>; op: Op; readOnly: boolean }) {
  const saved = typeof st[k] === "string" ? (st[k] as string) : "";
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return <textarea className="ex-matrix-text" rows={3} value={v} placeholder={placeholder} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={() => v !== saved && op({ key: k, op: "set", value: v.trim() || null })} />;
}

/** One line of text for the whole board, e.g. which ART event a group chose. */
function HeadingInput({ label, placeholder, st, op, readOnly, k = "heading" }: { label: string; placeholder?: string; st: Record<string, unknown>; op: Op; readOnly: boolean; k?: string }) {
  const saved = typeof st[k] === "string" ? (st[k] as string) : "";
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return (
    <label className="ex-heading">
      <span>{label}:</span>
      <input value={v} placeholder={placeholder} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={() => v !== saved && op({ key: k, op: "set", value: v.trim() || null })} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
    </label>
  );
}

/** The class day: 1 h 30 sessions with a 15 minute break between them, lunch after the second, and the last session ends when the class does. The trainer sets the start, the length of lunch and the end. */
const hhmm = (m: number) => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, "0")}`;
function dayBlocks(start: number, lunch: number, end: number) {
  const out: { name: string; d: number; kind: "s" | "b" | "l"; from: number; to: number }[] = [];
  let t = start, n = 0;
  const add = (name: string, d: number, kind: "s" | "b" | "l") => { out.push({ name, d, kind, from: t, to: t + d }); t += d; };
  add("Morning session 1", 90, "s"); add("Break", 15, "b"); add("Morning session 2", 90, "s"); add("Lunch", lunch, "l");
  while (t < end && n < 6) {
    n++;
    add(`Afternoon session ${n}`, Math.min(90, end - t), "s");
    if (end - t > 15) add("Break", 15, "b");
    else break;
  }
  return out;
}
function DayStructure({ st, op, trainer, readOnly }: BoardProps) {
  const start = typeof st["day:start"] === "number" ? (st["day:start"] as number) : 9 * 60, lunch = typeof st["day:lunch"] === "number" ? (st["day:lunch"] as number) : 45;
  const end = typeof st["day:end"] === "number" ? (st["day:end"] as number) : 17 * 60 + 30;
  const blocks = dayBlocks(start, lunch, end), t = blocks[blocks.length - 1]!.to;
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => { const d = new Date(); setNow(d.getHours() * 60 + d.getMinutes()); };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);
  const can = trainer && !readOnly;
  return (
    <section className="ex-board day" aria-label="Daily structure">
      <div className="day-head">
        <div><span className="ex-mono">Class agenda · daily structure</span><b>{hhmm(start)} to {hhmm(t)}</b></div>
        {can ? (
          <span className="day-set">
            <label>Starts at <input type="time" value={`${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`} onChange={(e) => { const [h, m] = e.target.value.split(":").map(Number); if (h !== undefined && m !== undefined && !Number.isNaN(h + m)) op({ key: "day:start", op: "set", value: h * 60 + m }); }} /></label>
            <label>Ends at <input type="time" value={`${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`} onChange={(e) => { const [h, m] = e.target.value.split(":").map(Number); if (h !== undefined && m !== undefined && !Number.isNaN(h + m)) op({ key: "day:end", op: "set", value: h * 60 + m }); }} /></label>
            <label>Lunch <select value={lunch} onChange={(e) => op({ key: "day:lunch", op: "set", value: Number(e.target.value) })}>{[30, 45, 60, 75, 90].map((m) => (<option key={m} value={m}>{m} min</option>))}</select></label>
          </span>
        ) : null}
      </div>
      <div className="day-track">
        {blocks.map((b, i) => {
          const live = now !== null && now >= b.from && now < b.to;
          return (
            <div key={i} className={`day-block ${b.kind}${live ? " live" : ""}${now !== null && now >= b.to ? " past" : ""}`} style={{ flexGrow: b.d }}>
              <small>{hhmm(b.from)}</small>
              <b>{b.name}</b>
              <span>{b.d >= 60 ? `${Math.floor(b.d / 60)} h${b.d % 60 ? ` ${b.d % 60}` : ""}` : `${b.d} min`}</span>
              {live ? <i style={{ width: `${((now! - b.from) / b.d) * 100}%` }} /> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Picks the board for an activity's `board` kind: the Class Studio boards, or question lanes. */
// The Class Studio boards and their logic arrive as their own bundle, the first time one is opened.
const StudioBoard = dynamic(() => import("@/components/studio-board"), { ssr: false, loading: () => <div className="studio-board faint" style={{ padding: 24 }}>Loading the exercise…</div> });

// The value stream identification template (Implementing SAFe lesson 9), in its own bundle.
const OvsBoard = dynamic(() => import("@/components/ovs-board").then((m) => m.OvsBoard), { ssr: false, loading: () => <div className="faint" style={{ padding: 24 }}>Loading the template…</div> });

// The KPI scorecard (Implementing SAFe lesson 13), in its own bundle.
const KpiBoard = dynamic(() => import("@/components/kpi-board").then((m) => m.KpiBoard), { ssr: false, loading: () => <div className="faint" style={{ padding: 24 }}>Loading the scorecard…</div> });

// SAFe for Architects lesson 1: the role identification worksheet and team formation.
const ArchRolesBoard = dynamic(() => import("@/components/arch-roles").then((m) => m.ArchRolesBoard), { ssr: false, loading: () => <div className="faint" style={{ padding: 24 }}>Loading the worksheet…</div> });

// SAFe for Architects lesson 1: shared architecture responsibility, a relay between the three architects.
const ArchShareBoard = dynamic(() => import("@/components/arch-share").then((m) => m.ArchShareBoard), { ssr: false, loading: () => <div className="faint" style={{ padding: 24 }}>Loading the board…</div> });

export function ExerciseBoard(props: BoardProps & { kind: string }) {
  if (props.kind === "archroles") return <ArchRolesBoard {...props} />;
  if (props.kind === "archshare") return <ArchShareBoard {...props} />;
  if (props.kind === "kpi") return <KpiBoard {...props} />;
  if (props.kind === "ovs") return <OvsBoard {...props} />;
  if (PI_ROOM_KINDS.has(props.kind)) return <PiRoomEmbed boardId={props.board.id} trainer={props.trainer} lang={typeof props.board.fields?.lang === "string" ? props.board.fields.lang : undefined} />;
  if (props.kind === "matrix") return <MatrixBoard {...props} />;
  // Every class's agenda opens with the structure of a class day, above the lessons.
  if (props.kind === "agenda") return (<div style={{ display: "grid", gap: 14, minWidth: 0 }}><DayStructure {...props} /><StudioBoard {...props} /></div>);
  if (POPM_KINDS.has(props.kind)) return <PopmBoard {...props} />;
  if (SSM_KINDS.has(props.kind)) return <SsmBoard {...props} />;
  if (SASM_KINDS.has(props.kind)) return <SasmBoard {...props} />;
  if (APM_KINDS.has(props.kind)) return <ApmBoard {...props} />;
  return STUDIO_KINDS.has(props.kind) || LSA_KINDS.has(props.kind) || RTE_KINDS.has(props.kind) || props.kind === "aart" || props.kind === "lab" || props.kind === "agenda" || props.kind === "lpm" ? <StudioBoard {...props} /> : <LanesBoard {...props} />;
}

/** The PI Planning preparation and simulation exercises (capacity, board, Coach Sync, draft plan review, business value, risks) all run on the class's own planning room. */
const PI_ROOM_KINDS = new Set(["cap", "pib", "pcs", "ppr", "pbv", "prm"]);
function PiRoomEmbed({ boardId, trainer, lang }: { boardId: string; trainer: boolean; lang?: string | undefined }) {
  const q = `?doc=${encodeURIComponent(boardId)}&mode=class${lang && lang !== "en" ? `&lang=${encodeURIComponent(lang)}` : ""}`;
  // The class has a planning room of its own. A trainer who set the simulation up under Plan →
  // Planning room instead can bring that room in here, for the students' links to reach it.
  const [gen, setGen] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const adopt = async () => {
    if (!window.confirm("Bring the room you set up under Plan → Planning room into this class? It replaces whatever this class's room holds.")) return;
    try {
      const r = await api<{ teams: number; tickets: number }>("POST", `/v1/boards/${encodeURIComponent(boardId)}/planning-room/adopt`, {});
      setMsg(`Brought in: ${r.teams} teams, ${r.tickets} tickets.`);
      setGen((g) => g + 1);
    } catch (e) {
      setMsg((e as ApiFailure).message);
    }
  };
  return (
    <div className="studio-board" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span className="ex-mono" style={{ color: "#4d5a52" }}>PI PLANNING BOARD · THIS CLASS&apos;S OWN ROOM · SET IT UP HERE ONCE, THEN EVERY TEAM WORKS THE EXERCISES ON IT</span>
        <span style={{ flex: 1 }} />
        {trainer ? (
          <button onClick={() => void adopt()} title="Copy the room you set up under Plan → Planning room into this class" style={{ font: "700 12px 'Helvetica Neue', Helvetica, Arial, sans-serif", color: "#0d1815", border: "2px solid #0d1815", borderRadius: 8, padding: "4px 10px", background: "#ffd37a", cursor: "pointer" }}>
            Bring in the room from Plan
          </button>
        ) : null}
        {msg ? <span className="faint">{msg}</span> : null}
        <a href={`/planning-room${q}`} target="_blank" rel="noreferrer" style={{ font: "700 12px 'Helvetica Neue', Helvetica, Arial, sans-serif", color: "#0d1815", border: "2px solid #0d1815", borderRadius: 8, padding: "4px 10px", background: "#fff", textDecoration: "none" }}>
          Open full screen ↗
        </a>
      </div>
      <iframe key={gen} src={`/embed/planning-room${q}`} title="PI planning board" style={{ width: "100%", height: "calc(100vh - 250px)", minHeight: 640, border: "2px solid #0d1815", borderRadius: 12, background: "#f4f1ea" }} />
    </div>
  );
}
