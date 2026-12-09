"use client";

// The planning suite's pages, ported from the design prototypes' logic (Trainyard Roadmap, OKR
// Board and PI Planning Board .dc.html): each keeps the prototype's state shape and rules and
// renders the generated layout in planning-views.tsx. What the prototype kept in browser storage
// lives in the workspace's documents (lib/doc.ts); the epic title is still the join key between
// the roadmap, the OKR board and the planning room, as in the prototype.

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Loading } from "@/components/ui";
import { OkrBoardView, PlanningRoomView, RoadmapView } from "@/components/planning-views";
import { useDoc, useDocOnce, type DocKey } from "@/lib/doc";
import { ALICE_FEATURES, GEEKBOOKS_FEATURES, type BacklogFeature } from "@/components/handout-scenarios";
import { api, ApiFailure, useMe } from "@/lib/api";
import { PokerTable } from "./planning-poker";

const page = (bg: string) => ({ margin: "-16px", padding: "0 0 60px", background: bg, minHeight: "100vh", fontFamily: "'Instrument Sans', sans-serif", color: "#14123a" }) as React.CSSProperties;
const Note = ({ text }: { text: string | null }) => (text ? <div style={{ margin: "0 5vw", padding: "10px 16px", background: "#fff4c2", border: "2px solid #14123a", borderRadius: 12, fontWeight: 600 }}>{text}</div> : null);

import { OutcomeRoadmap, markKind, type Mark, type MarkKind, type Outcome } from "./outcome-roadmap";

// ---- Roadmap -------------------------------------------------------------------------------
export type RoadItem = { id: string; title: string; type: "epic" | "enabler" | "feature"; lane: string; start: number; len: number; committed: boolean; placed: boolean };
export type RoadmapDoc = { lanes: { id: string; name: string; info: string }[]; items: RoadItem[]; miles: Mark[]; /** ART outcomes: the rows of the outcome-driven roadmap. */ outcomes?: Outcome[] };
const COL: Record<string, string> = { epic: "#4a5fe8", enabler: "#c8372d", feature: "#14123a" };
const TN: Record<string, string> = { epic: "Epic", enabler: "Enabler", feature: "Feature" };
const MAX = 12;
function toB64(buf: ArrayBuffer): string {
  let out = "";
  const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i += 0x8000) out += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(out);
}
const TINT = ["#cfe9e4", "#e6e0f7", "#f6e3c9"];
const BAND = ["Forecast in quarters", "Forecast in half years", "Forecast in years"];
const nid = (p: string) => p + Math.random().toString(36).slice(2, 8);
export const ROADMAP_SAMPLE: RoadmapDoc = {
  lanes: [{ id: "a1", name: "ART 1", info: "Navigation" }, { id: "a2", name: "ART 2", info: "Perception" }, { id: "a3", name: "ART 3", info: "Delivery" }],
  items: [
    { id: "i1", title: "GPS", type: "epic", lane: "a1", start: 1, len: 1, committed: true, placed: true },
    { id: "i2", title: "Follow route", type: "epic", lane: "a1", start: 2, len: 2, committed: true, placed: true },
    { id: "i3", title: "Make turns", type: "epic", lane: "a1", start: 4, len: 2, committed: false, placed: true },
    { id: "i4", title: "Mapping software", type: "enabler", lane: "a1", start: 6, len: 3, committed: false, placed: true },
    { id: "i5", title: "Surround cameras", type: "enabler", lane: "a2", start: 1, len: 2, committed: true, placed: true },
    { id: "i6", title: "Stay in lane", type: "epic", lane: "a2", start: 3, len: 2, committed: true, placed: true },
    { id: "i7", title: "Obey traffic laws", type: "epic", lane: "a2", start: 5, len: 3, committed: false, placed: true },
    { id: "i8", title: "Forward radar", type: "enabler", lane: "a3", start: 1, len: 1, committed: true, placed: true },
    { id: "i9", title: "Ultrasonic sensors", type: "enabler", lane: "a3", start: 2, len: 2, committed: true, placed: true },
    { id: "i10", title: "Delivery spike", type: "enabler", lane: "a3", start: 6, len: 3, committed: false, placed: true },
    { id: "i11", title: "Self-park", type: "epic", lane: "a3", start: 9, len: 3, committed: false, placed: false },
    { id: "i12", title: "Real-time status", type: "feature", lane: "a1", start: 1, len: 1, committed: false, placed: false },
  ],
  miles: [
    { id: "m1", title: "Annual suppliers’ event", at: 1, release: false, pos: 0.2 },
    { id: "m2", title: "Route following v1.0", at: 5, release: true },
    { id: "m3", title: "First field test", at: 7, release: false },
    { id: "m4", title: "On-road certification", at: 10, release: false },
    // The outcome-driven roadmap example (Leading SAFe 4-10).
    { id: "o1a", title: "Assistant used in 20% of sessions", at: 1, release: false, kind: "outcome", out: "oc1", pos: 0.25 },
    { id: "o1b", title: "Assistant used in 35% of sessions", at: 1, release: false, kind: "outcome", out: "oc1", pos: 0.7 },
    { id: "o1c", title: "Model review board sign-off", at: 2, release: false, kind: "milestone", out: "oc1", pos: 0.17 },
    { id: "o1d", title: "Assistant 1.0", at: 2, release: true, kind: "release", out: "oc1", pos: 0.47 },
    { id: "o1e", title: "Customers cite AI as reason to choose", at: 2, release: false, kind: "outcome", out: "oc1", pos: 0.8 },
    { id: "o1f", title: "Pricing decision", at: 3, release: false, kind: "milestone", out: "oc1", pos: 0.17 },
    { id: "o1g", title: "Partner integration freeze", at: 3, release: false, kind: "milestone", out: "oc1", pos: 0.45 },
    { id: "o1h", title: "Assistant 2.0", at: 3, release: true, kind: "release", out: "oc1", pos: 0.75 },
    { id: "o2a", title: "Opt-in above 50%", at: 1, release: false, kind: "outcome", out: "oc2", pos: 0.25 },
    { id: "o2b", title: "Privacy review", at: 1, release: false, kind: "milestone", out: "oc2", pos: 0.7 },
    { id: "o2c", title: "Regulatory submission", at: 2, release: false, kind: "milestone", out: "oc2", pos: 0.17 },
    { id: "o2d", title: "Complaint rate below 1%", at: 2, release: false, kind: "outcome", out: "oc2", pos: 0.5 },
    { id: "o2e", title: "External audit", at: 3, release: false, kind: "milestone", out: "oc2", pos: 0.17 },
    { id: "o2f", title: "AI on by default for every customer", at: 3, release: false, kind: "outcome", out: "oc2", pos: 0.75 },
    { id: "o3a", title: "Every team ships one AI-assisted feature", at: 1, release: false, kind: "outcome", out: "oc3", pos: 0.4 },
    { id: "o3b", title: "Shared evaluation harness live", at: 1, release: false, kind: "milestone", out: "oc3", pos: 0.7 },
    { id: "x1", title: "Platform 4.2", at: 2, release: true, kind: "release", pos: 0.25 },
    { id: "x2", title: "Security certification", at: 2, release: false, kind: "milestone", pos: 0.8 },
    { id: "x3", title: "Trade show", at: 3, release: false, kind: "milestone", pos: 0.3 },
    { id: "x4", title: "Fiscal year close", at: 3, release: false, kind: "milestone", pos: 0.7 },
  ],
  outcomes: [
    { id: "oc1", title: "Make AI assistance the capability customers choose the platform for.", kind: "moonshot", desc: "" },
    { id: "oc2", title: "Earn the trust to put AI in front of every customer", kind: "roofshot", desc: "" },
    { id: "oc3", title: "Accelerate the ART’s capacity to build with AI.", kind: "roofshot", desc: "" },
  ],
};
export const BLANK_ROADMAP: RoadmapDoc = { lanes: [{ id: "a1", name: "ART 1", info: "Name this train" }, { id: "a2", name: "ART 2", info: "Name this train" }], items: [], miles: [], outcomes: [{ id: "oc1", title: "Name the first ART outcome", kind: "roofshot", desc: "" }] };

type RoadState = RoadmapDoc & { tab: "timeline" | "plan" | "outcomes"; arm: MarkKind; from: number; count: number; curPI: number; sel: { k: "i" | "m" | "o"; id: string } | null; checked: Record<string, boolean>; newText: string; ghost: { x: number; y: number; id: string } | null; flash: string | null };

export function RoadmapPage() {
  const { doc, loaded, save, error } = useDoc<RoadmapDoc>("roadmap");
  const [s, setS] = useState<RoadState | null>(null);
  const sRef = useRef<RoadState | null>(null);
  sRef.current = s;
  useEffect(() => {
    if (loaded && !s) setS({ ...structuredClone(doc ?? ROADMAP_SAMPLE), ...(typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tab") === "outcomes" ? { tab: "outcomes" as const, count: 3 } : { tab: "timeline" as const, count: 12 }), arm: "milestone", from: 1, curPI: 1, sel: null, checked: {}, newText: "", ghost: null, flash: null });
  }, [loaded, doc, s]);
  useEffect(() => {
    if (s) save({ lanes: s.lanes, items: s.items, miles: s.miles, outcomes: s.outcomes ?? [] });
  }, [s, save]);
  const set = useCallback((fn: (t: RoadState) => Partial<RoadState>) => setS((t) => (t ? { ...t, ...fn(t) } : t)), []);
  if (!s) return <Loading error={error ? new ApiFailure(0, "ERROR", error) : null} />;
  const upd = (id: string, patch: Partial<RoadItem>) => set((t) => ({ items: t.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }));
  const cell = () => { const t = document.querySelector("[data-track]"); if (!t) return null; const r = t.getBoundingClientRect(); return { r, w: r.width / sRef.current!.count }; };
  const laneAt = (x: number, y: number) => {
    const el = document.elementsFromPoint(x, y).map((e) => e.closest && e.closest("[data-lane]")).find(Boolean) as Element | undefined;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { lane: el.getAttribute("data-lane")!, cell: Math.floor((x - r.left) / (r.width / sRef.current!.count)) + sRef.current!.from };
  };
  const drag = (e: React.PointerEvent, id: string, mode: "move" | "resize" | "new") => {
    e.stopPropagation();
    if (e.button) return;
    const it = s.items.find((i) => i.id === id)!, c = cell();
    const d = { x0: e.clientX, y0: e.clientY, start0: it.start, len0: it.len, moved: false, w: c ? c.w : 80 };
    const mv = (ev: PointerEvent) => {
      const dx = ev.clientX - d.x0;
      if (!d.moved && Math.abs(dx) + Math.abs(ev.clientY - d.y0) < 4) return;
      d.moved = true;
      if (mode === "new") { set(() => ({ ghost: { x: ev.clientX + 12, y: ev.clientY + 12, id } })); return; }
      if (mode === "resize") { upd(id, { len: Math.max(1, Math.min(MAX + 1 - d.start0, d.len0 + Math.round(dx / d.w))) }); return; }
      const hit = laneAt(ev.clientX, ev.clientY);
      const start = Math.max(1, Math.min(MAX + 1 - d.len0, d.start0 + Math.round(dx / d.w)));
      upd(id, hit ? { start, lane: hit.lane } : { start });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      if (mode === "new") {
        set(() => ({ ghost: null }));
        if (d.moved) { const hit = laneAt(ev.clientX, ev.clientY); if (hit) upd(id, { placed: true, lane: hit.lane, start: Math.max(1, Math.min(MAX, hit.cell)) }); }
      }
      set(() => ({ sel: { k: "i", id } }));
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
  };
  const pack = (laneId: string) => {
    const ends: number[] = [], out: { i: RoadItem; r: number; s: number; e: number }[] = [];
    s.items.filter((i) => i.placed && i.lane === laneId).sort((a, b) => a.start - b.start).forEach((i) => {
      let r = ends.findIndex((e) => e <= i.start);
      if (r < 0) { r = ends.length; ends.push(0); }
      ends[r] = i.start + i.len;
      const a = Math.max(i.start, s.from), e = Math.min(i.start + i.len, s.from + s.count);
      if (e > a) out.push({ i, r, s: a, e });
    });
    return { out, rows: Math.max(ends.length, 1) };
  };
  const addCardRaw = (title: string, extra: Partial<RoadItem> = {}) => { const id = nid("n"); set((t) => ({ items: [...t.items, { id, title, type: "feature", lane: t.lanes[0]?.id ?? "", start: t.from, len: 1, committed: false, placed: false, ...extra }], sel: { k: "i", id } })); };
  const N = s.count, from = s.from;
  const selI = s.sel?.k === "i" ? s.items.find((i) => i.id === s.sel!.id) : undefined;
  const selM = s.sel?.k === "m" ? s.miles.find((m) => m.id === s.sel!.id) : undefined;
  const seg = (on: boolean) => ({ bg: on ? "#14123a" : "transparent", fg: on ? "#fff" : "#14123a" });
  const pct = (n: number) => `${(n * 100) / N}%`;
  const lanes = s.lanes.map((l) => {
    const { out, rows } = pack(l.id);
    return {
      id: l.id, name: l.name, info: `${s.items.filter((i) => i.placed && i.lane === l.id).length} cards`, h: Math.max(84, rows * 46 + 14),
      dbl: (e: React.MouseEvent) => { if (e.target !== e.currentTarget) return; const r = e.currentTarget.getBoundingClientRect(); addCardRaw("New card", { placed: true, lane: l.id, start: Math.floor((e.clientX - r.left) / (r.width / N)) + from, type: "epic" }); },
      items: out.map(({ i, r, s: a, e }, n) => { const on = selI?.id === i.id; return { title: i.title, left: pct(a - from), w: `calc(${pct(e - a)} - 4px)`, top: 7 + r * 46, color: COL[i.type], border: i.committed ? "solid" : "dashed", op: i.committed ? 1 : 0.82, outline: on ? "3px solid #ff3d8f" : "none", z: on ? 5 : 1, anim: s.flash === i.id ? "pulse .7s 3" : `rm-grow .55s ${120 + n * 45}ms cubic-bezier(.2,.8,.2,1) both`, down: (ev: React.PointerEvent) => drag(ev, i.id, "move"), resize: (ev: React.PointerEvent) => drag(ev, i.id, "resize") }; }),
    };
  });
  const pis: any[] = [], bands: any[] = [];
  for (let k = 0; k < N; k++) { const a = from + k, b = a <= 4 ? 0 : a <= 8 ? 1 : 2; pis.push({ label: "PI " + a, tint: TINT[b] }); bands.push({ tint: TINT[b], label: k === 0 || a === 5 || a === 9 ? BAND[b] : "" }); }
  // One label per PI on the timeline: marks that belong to an ART outcome live on the Outcomes tab,
  // and several in one PI collapse to the first with a "+N more" count instead of stacking.
  const inView = s.miles.filter((m) => markKind(m) !== "outcome" && !m.out && m.at >= from && m.at < from + N);
  const firstPerPI = inView.filter((m, i) => inView.findIndex((x) => x.at === m.at) === i);
  const miles = firstPerPI.map((m) => { const more = inView.filter((x) => x.at === m.at).length - 1; return { more, all: inView.filter((x) => x.at === m.at).map((x) => x.title).join(" · "), m }; }).map(({ m, more, all }) => ({ title: more ? `${m.title} +${more}` : m.title, tip: all, pad: N > 6 && m.at % 2 === 0 ? 15 : 0, ws: N > 6 ? "nowrap" : "normal", left: N > 6 ? `calc(${pct(m.at - from - 0.5)} + 2px)` : `calc(${pct(m.at - from + 0.5)} - 80px)`, w: N > 6 ? `calc(${pct(2)} - 4px)` : "160px", fill: m.release ? "#ffe14d" : "#8a8a99", outline: selM?.id === m.id ? "3px solid #ff3d8f" : "none", pick: (e: React.MouseEvent) => { e.stopPropagation(); set(() => ({ sel: { k: "m", id: m.id } })); } }));
  const cards = s.items.map((i) => ({
    title: i.title, color: COL[i.type], op: i.placed ? 1 : 0.6, cursor: i.placed ? "default" : "grab", bg: selI?.id === i.id ? "#fff4c2" : "#fff",
    sub: TN[i.type] + (i.placed ? ` · ${s.lanes.find((l) => l.id === i.lane)?.name ?? ""} · PI ${i.start}` : " · not on board"),
    checked: !!s.checked[i.id], toggle: () => set((t) => ({ checked: { ...t.checked, [i.id]: !t.checked[i.id] } })), stop: (e: React.SyntheticEvent) => e.stopPropagation(),
    action: i.placed ? "Locate" : "Place", down: (e: React.PointerEvent) => { if (!i.placed) drag(e, i.id, "new"); },
    locate: () => {
      if (i.placed) { const nf = i.start < from || i.start >= from + N ? Math.max(1, Math.min(MAX + 1 - N, i.start)) : from; set(() => ({ tab: "timeline", from: nf, sel: { k: "i", id: i.id }, flash: i.id })); setTimeout(() => set(() => ({ flash: null })), 2200); }
      else upd(i.id, { placed: true, start: from, lane: i.lane || s.lanes[0]?.id || "" });
    },
  }));
  const unplacedChecked = s.items.filter((i) => s.checked[i.id] && !i.placed).length;
  const planCols = [0, 1, 2].map((o) => {
    const pi = s.curPI + o, its = s.items.filter((i) => i.placed && i.start === pi);
    const mk = (i: RoadItem) => ({ title: i.title, color: COL[i.type], lane: `${s.lanes.find((l) => l.id === i.lane)?.name ?? ""} · ${i.len} ${i.len > 1 ? "PIs" : "PI"}`, bd: selI?.id === i.id ? "#ff3d8f" : "transparent", pick: () => { if (o === 0) upd(i.id, { committed: !i.committed }); set(() => ({ sel: { k: "i", id: i.id } })); }, left: (e: React.MouseEvent) => { e.stopPropagation(); upd(i.id, { start: Math.max(1, i.start - 1) }); }, right: (e: React.MouseEvent) => { e.stopPropagation(); upd(i.id, { start: Math.min(MAX, i.start + 1) }); } });
    const groups = o === 0 ? [{ name: "COMMITTED", hd: "flex", cards: its.filter((i) => i.committed).map(mk) }, { name: "UNCOMMITTED", hd: "flex", cards: its.filter((i) => !i.committed).map(mk) }] : [{ name: "", hd: "none", cards: its.map(mk) }];
    const ms = s.miles.filter((m) => markKind(m) !== "outcome" && m.at === pi).map((m) => ({ title: m.title, fill: m.release ? "#ffe14d" : "#8a8a99" }));
    return { title: o === 0 ? `PI ${pi} Plan` : `PI +${o} (PI ${pi})`, groups, miles: ms, noMiles: !ms.length, empty: !its.length, isFirst: o === 0 };
  });
  const mapI = (f: (i: RoadItem) => Partial<RoadItem>) => set((t) => ({ items: t.items.map((i) => (selI && i.id === selI.id ? { ...i, ...f(i) } : i)) }));
  const mapM = (f: (m: RoadmapDoc["miles"][number]) => Partial<RoadmapDoc["miles"][number]>) => set((t) => ({ miles: t.miles.map((m) => (selM && m.id === selM.id ? { ...m, ...f(m) } : m)) }));
  const sel = selI ? { isCard: true, title: selI.title, startLabel: selI.len > 1 ? `${selI.start}–${selI.start + selI.len - 1}` : String(selI.start), commitLabel: selI.committed ? "Committed" : "Uncommitted", commitBg: selI.committed ? "#5ff0e0" : "#fff" } : selM ? { isMile: true, title: selM.title, at: selM.at, relLabel: selM.release ? "Release" : "Milestone", relBg: selM.release ? "#ffe14d" : "#fff" } : null;
  const outcomesNode = (
    <OutcomeRoadmap
      outcomes={s.outcomes ?? []} marks={s.miles} from={from} count={N} max={MAX} sel={s.sel?.k === "i" ? null : (s.sel as { k: "m" | "o"; id: string } | null)} arm={s.arm}
      setArm={(k) => set(() => ({ arm: k }))}
      prev={() => set((t) => ({ from: Math.max(1, t.from - 1) }))} next={() => set((t) => ({ from: Math.min(MAX + 1 - t.count, t.from + 1) }))}
      pick={(sel) => set(() => ({ sel }))}
      addMark={(out, at, pos) => { const id = nid("m"); set((t) => ({ miles: [...t.miles, { id, title: `New ${t.arm}`, at, pos, release: t.arm === "release", kind: t.arm, out }], sel: { k: "m", id } })); }}
      updMark={(id, patch) => set((t) => ({ miles: t.miles.map((m) => (m.id === id ? { ...m, ...patch } : m)) }))}
      delMark={(id) => set((t) => ({ miles: t.miles.filter((m) => m.id !== id), sel: null }))}
      addOutcome={() => { const id = nid("oc"); set((t) => ({ outcomes: [...(t.outcomes ?? []), { id, title: "New ART outcome", kind: "roofshot", desc: "" }], sel: { k: "o", id } })); }}
      updOutcome={(id, patch) => set((t) => ({ outcomes: (t.outcomes ?? []).map((o) => (o.id === id ? { ...o, ...patch } : o)) }))}
      delOutcome={(id) => set((t) => ({ outcomes: (t.outcomes ?? []).filter((o) => o.id !== id), miles: t.miles.map((m) => (m.out === id ? { ...m, out: "" } : m)), sel: null }))}
      loadTemplate={() => set((t) => ({ outcomes: [...(t.outcomes ?? []).filter((o) => !(BLANK_ROADMAP.outcomes ?? []).some((b) => b.title === o.title && !o.desc) && !(ROADMAP_SAMPLE.outcomes ?? []).some((x) => x.id === o.id)), ...structuredClone(ROADMAP_SAMPLE.outcomes ?? [])], miles: [...t.miles, ...structuredClone(ROADMAP_SAMPLE.miles).filter((m) => m.out !== undefined && !t.miles.some((x) => x.id === m.id))], from: 1, count: 3, sel: null }))}
    />
  );
  const v = {
    tabs: ([["timeline", "Roadmap"], ["plan", "PI plan"], ["outcomes", "Outcomes"]] as const).map(([k, n]) => ({ n, ...seg(s.tab === k), go: () => set((t) => ({ tab: k, sel: null, count: k === "outcomes" ? 3 : t.count, from: k === "outcomes" ? Math.min(t.from, MAX - 2) : t.from })) })),
    zooms: ([[12, "Portfolio · 1–3 yr"], [6, "Solution · 6 PIs"], [3, "PI roadmap · 3 PIs"]] as const).map(([n, l]) => ({ n: l, ...seg(N === n), go: () => set((t) => ({ count: n, from: Math.max(1, Math.min(MAX + 1 - n, n === 12 ? 1 : t.from)) })) })),
    isTimeline: s.tab === "timeline", isPlan: s.tab === "plan", isOutcomes: s.tab === "outcomes", outcomesNode, cellPct: 100 / N, pis, bands, showBands: true, lanes, miles, cards, planCols, curPI: s.curPI,
    legend: [{ c: COL.epic, n: "Epic" }, { c: COL.enabler, n: "Enabler" }, { c: COL.feature, n: "Feature" }],
    windowLabel: `PI ${from}–${from + N - 1}`,
    prev: () => set((t) => ({ from: Math.max(1, t.from - 1) })), next: () => set((t) => ({ from: Math.min(MAX + 1 - t.count, t.from + 1) })),
    prevPI: () => set((t) => ({ curPI: Math.max(1, t.curPI - 1) })), nextPI: () => set((t) => ({ curPI: Math.min(MAX - 2, t.curPI + 1) })),
    mileClick: (e: React.MouseEvent) => { const r = e.currentTarget.getBoundingClientRect(); const at = Math.floor((e.clientX - r.left) / (r.width / N)) + from; const id = nid("m"); set((t) => ({ miles: [...t.miles, { id, title: "New milestone", at, release: false }], sel: { k: "m", id } })); },
    newText: s.newText, setNew: (e: React.ChangeEvent<HTMLInputElement>) => set(() => ({ newText: e.target.value })),
    newKey: (e: React.KeyboardEvent) => { if (e.key === "Enter") { addCardRaw(s.newText.trim() || "New card"); set(() => ({ newText: "" })); } },
    addCard: () => { addCardRaw(s.newText.trim() || "New card"); set(() => ({ newText: "" })); },
    allChecked: s.items.length > 0 && s.items.every((i) => s.checked[i.id]), cardCount: s.items.length,
    toggleAll: () => set((t) => { const all = t.items.every((i) => t.checked[i.id]); const c: Record<string, boolean> = {}; t.items.forEach((i) => (c[i.id] = !all)); return { checked: c }; }),
    delChecked: () => set((t) => ({ items: t.items.filter((i) => !t.checked[i.id]), checked: {}, sel: null })),
    addToBoard: () => set((t) => ({ items: t.items.map((i) => (t.checked[i.id] && !i.placed ? { ...i, placed: true, start: t.from, lane: i.lane || t.lanes[0]?.id || "" } : i)), checked: {} })),
    addBg: unplacedChecked ? "#ffe14d" : "#e9e4d6", addCount: unplacedChecked ? ` (${unplacedChecked})` : "",
    ghost: !!s.ghost, ghostX: s.ghost?.x ?? 0, ghostY: s.ghost?.y ?? 0, ghostTitle: s.ghost ? s.items.find((i) => i.id === s.ghost!.id)?.title ?? "" : "", ghostColor: s.ghost ? COL[s.items.find((i) => i.id === s.ghost!.id)?.type ?? "feature"] : "#14123a",
    hasSel: !!sel, noSel: !sel, sel: sel ?? {},
    setTitle: (e: React.ChangeEvent<HTMLInputElement>) => { const val = e.target.value; if (selI) mapI(() => ({ title: val })); else mapM(() => ({ title: val })); },
    typeOpts: (["epic", "enabler", "feature"] as const).map((k) => ({ n: TN[k], bg: selI?.type === k ? COL[k] : "#fff", fg: selI?.type === k ? "#fff" : "#14123a", go: () => mapI(() => ({ type: k })) })),
    laneOpts: s.lanes.map((l) => ({ id: l.id, name: `${l.name} · ${l.info}`, sel: selI?.lane === l.id })), laneVal: selI?.lane ?? "",
    setLane: (e: React.ChangeEvent<HTMLSelectElement>) => { const val = e.target.value; mapI(() => ({ lane: val })); },
    lenDown: () => mapI((i) => ({ len: Math.max(1, i.len - 1) })), lenUp: () => mapI((i) => ({ len: Math.min(MAX + 1 - i.start, i.len + 1) })),
    toggleCommit: () => mapI((i) => ({ committed: !i.committed })), toCollection: () => mapI(() => ({ placed: false })),
    mileLeft: () => mapM((m) => ({ at: Math.max(1, m.at - 1) })), mileRight: () => mapM((m) => ({ at: Math.min(MAX, m.at + 1) })), toggleRelease: () => mapM((m) => ({ release: !m.release, kind: m.release ? "milestone" : "release" })),
    delSel: () => set((t) => (t.sel?.k === "i" ? { items: t.items.filter((i) => i.id !== t.sel!.id), sel: null } : { miles: t.miles.filter((m) => m.id !== t.sel!.id), sel: null })),
    // The sample is built in and never changes; loading it replaces this roadmap, so ask first
    // when the roadmap holds work of its own.
    loadSample: () => {
      const mine = JSON.stringify({ i: s.items, m: s.miles }) !== JSON.stringify({ i: ROADMAP_SAMPLE.items, m: ROADMAP_SAMPLE.miles });
      if (mine && (s.items.length || s.miles.length) && !window.confirm("Replace your roadmap with the SAFe sample? Your own cards and milestones on this roadmap will be replaced.")) return;
      set((t) => ({ ...structuredClone(ROADMAP_SAMPLE), sel: null, checked: {}, from: 1, count: t.tab === "outcomes" ? 3 : t.count }));
    },
    loadBlank: () => set(() => ({ ...structuredClone(BLANK_ROADMAP), sel: null, checked: {}, from: 1 })),
  };
  return (
    <div style={page("#f4f1ea")}>
      <style>{`@media (prefers-reduced-motion:reduce){*{animation:none!important}}@keyframes rm-grow{from{opacity:0;transform:scaleX(.15);transform-origin:left center}to{opacity:1;transform:none}}@keyframes rm-drop{from{opacity:0;transform:translateY(-18px)}to{opacity:1;transform:none}}@keyframes pulse{0%,100%{box-shadow:0 0 0 0 #ff3d8f}50%{box-shadow:0 0 0 8px transparent}}@keyframes rise{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}`}</style>
      <Note text={error} />
      <RoadmapView v={v} />
    </div>
  );
}

// ---- OKR board -----------------------------------------------------------------------------
type Kr = { t: string; a: number; b: number; n: number; c: number; u: string };
export type OkrDoc = { objs: { id: string; title: string; krs: Kr[] }[]; links: Record<string, string[]> };
const ACC = ["#ff8a3d", "#d94fb5", "#ef4b4b", "#7bd34f"];
export const OKR_SAMPLE: OkrDoc = {
  objs: [
    { id: "o1", title: "Increase customer satisfaction", krs: [{ t: "NPS from 32 to 50", a: 32, b: 50, n: 44, c: 2, u: "" }, { t: "Support first reply under 2 h", a: 8, b: 2, n: 4, c: 1, u: "h" }, { t: "Churn below 3 %", a: 6, b: 3, n: 5.2, c: 0, u: "%" }] },
    { id: "o2", title: "Optimize operational processes", krs: [{ t: "Lead time from 90 to 45 days", a: 90, b: 45, n: 58, c: 1, u: "d" }, { t: "Release every PI without hotfix", a: 0, b: 4, n: 3, c: 2, u: "" }, { t: "Cut manual hand-offs by 40 %", a: 0, b: 40, n: 18, c: 1, u: "%" }] },
    { id: "o3", title: "Drive higher conversion rates", krs: [{ t: "Trial to paid from 8 to 14 %", a: 8, b: 14, n: 9, c: 0, u: "%" }, { t: "Checkout drop-off under 20 %", a: 38, b: 20, n: 33, c: 0, u: "%" }] },
    { id: "o4", title: "Integrate advanced analytics", krs: [{ t: "5 teams on shared metrics", a: 0, b: 5, n: 4, c: 2, u: "" }, { t: "Forecast accuracy to 85 %", a: 60, b: 85, n: 71, c: 1, u: "%" }, { t: "Dashboards live for all ARTs", a: 0, b: 3, n: 2, c: 1, u: "" }] },
  ],
  links: { o1: ["Follow route"], o2: ["Mapping software", "Delivery spike"], o3: ["Obey traffic laws"], o4: ["GPS"] },
};
const FALLBACK_EPICS = [{ title: "GPS", start: 1, len: 1 }, { title: "Follow route", start: 2, len: 2 }, { title: "Stay in lane", start: 3, len: 2 }, { title: "Obey traffic laws", start: 5, len: 3 }, { title: "Mapping software", start: 6, len: 3 }, { title: "Delivery spike", start: 6, len: 3 }];
const CONF = ["Low", "Med", "High"];
const prog = (k: Kr) => Math.max(0, Math.min(1, (k.n - k.a) / (k.b - k.a)));
const hue = (p: number) => (p >= 0.7 ? "#5fb83a" : p >= 0.4 ? "#ffb020" : "#ef4b4b");

export function OkrBoardPage() {
  const { doc, loaded, save, error } = useDoc<OkrDoc>("okr-board");
  const road = useDocOnce<RoadmapDoc>("roadmap");
  const [s, setS] = useState<(OkrDoc & { sel: string; hov: string | null }) | null>(null);
  useEffect(() => {
    if (loaded && !s) setS({ ...structuredClone(doc ?? OKR_SAMPLE), sel: (doc ?? OKR_SAMPLE).objs[0]?.id ?? "o1", hov: null });
  }, [loaded, doc, s]);
  useEffect(() => {
    if (s) save({ objs: s.objs, links: s.links });
  }, [s, save]);
  if (!s || road === undefined) return <Loading error={error ? new ApiFailure(0, "ERROR", error) : null} />;
  const set = (fn: (t: NonNullable<typeof s>) => Partial<NonNullable<typeof s>>) => setS((t) => (t ? { ...t, ...fn(t) } : t));
  const fromRoad = (road?.items ?? []).filter((i) => i.placed && i.type === "epic").map((i) => ({ title: i.title, start: i.start, len: i.len }));
  const epics = fromRoad.length ? fromRoad : FALLBACK_EPICS;
  const byTitle: Record<string, { title: string; start: number; len: number }> = {};
  epics.forEach((e) => (byTitle[e.title] = e));
  const setKr = (oid: string, i: number, patch: Partial<Kr>) => set((t) => ({ objs: t.objs.map((o) => (o.id === oid ? { ...o, krs: o.krs.map((k, j) => (j === i ? { ...k, ...patch } : k)) } : o)) }));
  const score = (o: OkrDoc["objs"][number]) => o.krs.reduce((a, k) => a + prog(k), 0) / (o.krs.length || 1);
  const cards = s.objs.map((o, oi) => {
    const sc = score(o), ep = (s.links[o.id] ?? []).map((t) => byTitle[t]).filter(Boolean) as { start: number; len: number }[];
    const cover = Array.from({ length: 12 }, (_, k) => ({ bg: ep.some((e) => k + 1 >= e.start && k + 1 < e.start + e.len) ? ACC[oi % 4] : "#d9d4c7" }));
    return { title: o.title, accent: ACC[oi % 4], ink: "#14123a", krCount: o.krs.length, score: sc.toFixed(2), scoreColor: hue(sc), epicCount: ep.length, cover, outline: s.sel === o.id ? "3px solid #ffe14d" : "none", pick: () => set(() => ({ sel: o.id })), stop: (e: React.SyntheticEvent) => e.stopPropagation(),
      rename: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { const val = e.target.value; set((t) => ({ objs: t.objs.map((x) => (x.id === o.id ? { ...x, title: val } : x)) })); },
      rings: o.krs.map((k, i) => { const r = 98 - i * 20, c = 2 * Math.PI * r, p = prog(k), on = s.hov === o.id + i; return { r, w: on ? 17 : 13, color: hue(p), dash: `${p * c} ${c}` }; }) };
  });
  const so = s.objs.find((o) => o.id === s.sel) ?? s.objs[0]!, si = s.objs.indexOf(so);
  const krs = so.krs.map((k, i) => { const p = prog(k), lo = Math.min(k.a, k.b), hi = Math.max(k.a, k.b), step = hi - lo > 20 ? 1 : 0.1; return { title: k.t, now: k.n, target: k.b, unit: k.u, min: lo, max: hi, step, color: hue(p), bg: s.hov === so.id + i ? "#fff" : "transparent", enter: () => set(() => ({ hov: so.id + i })), leave: () => set(() => ({ hov: null })), rename: (e: React.ChangeEvent<HTMLInputElement>) => setKr(so.id, i, { t: e.target.value }), set: (e: React.ChangeEvent<HTMLInputElement>) => setKr(so.id, i, { n: +e.target.value }), conf: CONF.map((n, ci) => ({ n, bg: k.c === ci ? ["#ff9fc6", "#ffe14d", "#5ff0e0"][ci] : "#fff", go: () => setKr(so.id, i, { c: ci }) })) }; });
  const linked = new Set<string>();
  Object.values(s.links).forEach((a) => a.forEach((t) => linked.add(t)));
  const mapRows = epics.map((e) => ({ title: e.title, ink: linked.has(e.title) ? "#14123a" : "#c8372d", warn: linked.has(e.title) ? "" : " · unfunded", cells: s.objs.map((o, oi) => { const on = (s.links[o.id] ?? []).includes(e.title); return { bg: on ? ACC[oi % 4] : "#fff", mark: on ? "✓" : "", go: () => set((t) => { const cur = t.links[o.id] ?? []; return { links: { ...t.links, [o.id]: on ? cur.filter((x) => x !== e.title) : [...cur, e.title] } }; }) }; }) }));
  const un = epics.filter((e) => !linked.has(e.title)).length;
  const v = { cards, krs, selTitle: so.title.toUpperCase(), selAccent: ACC[si % 4], objCount: s.objs.length, mapHead: s.objs.map((o, i) => ({ title: o.title, accent: ACC[i % 4] })), mapRows, unfundedMsg: un ? `${un} epic${un > 1 ? "s" : ""} not tied to any objective` : "Every epic supports an objective", unfundedColor: un ? "#c8372d" : "#2f7d1f" };
  return (
    <div style={page("#0b0a2e")}>
      <style>{`@keyframes rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}@keyframes okr-fill{from{stroke-dasharray:0 1400}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`}</style>
      <Note text={error} />
      <OkrBoardView v={v} />
    </div>
  );
}

// ---- Planning room (the multi-team train yard) --------------------------------------------
/** The work hierarchy (epic → capability → feature → story) plus risks and PI objectives; `en` marks an enabler. */
type TType = "epic" | "capability" | "feature" | "story" | "risk" | "pio" | "dep";
/** A milestone or event on the ART planning board, on an iteration (0 = next PI). */
type Milestone = { id: string; t: string; iter: number };
type Ticket = { id: string; type: TType; title: string; text?: string; en?: boolean; note?: string; f?: Record<string, string>; team: number; iter: number | null; pts: number; est?: string; parent?: string; roam?: string | null; bv?: number; commit?: boolean; /** Actual business value scored at the System Demo (PI objectives); null or absent = not scored. */ abv?: number | null; /** The ART PI objective this team objective rolls up into. */ art?: string; /** PI objectives: the features and stories that deliver it. */ links?: string[]; /** A dependency owed by a shared service (UX, System Architecture) rather than a team: team 0 plus this. */ svc?: "ux" | "arch" };
/** An ART PI objective: team objectives roll up into it (template mode). */
type ArtObj = { id: string; title: string; commit: boolean };
/** One PI of the predictability history: each team's percentage, and the ART's (null = from the teams). */
type PiHist = { name: string; teams: Record<string, number | null>; art: number | null };
/** The PI calendar: start date, weeks per iteration, iterations in the PI (the last one is IP). */
export type Cal = { start: string; weeks: 1 | 2 | 3; n: number };
/** A team's capacity the SAFe way: eight points per full-time member per two-week iteration, less vacation days (Leading SAFe). */
export type TeamCap = { rows: { r: string; n: number; a: number; on: boolean }[]; vac: number };
export const SAMPLE_TEAM: TeamCap = { rows: [{ r: "Developers", n: 3, a: 100, on: true }, { r: "Testers", n: 2, a: 100, on: true }, { r: "Product Owner", n: 1, a: 100, on: false }, { r: "Scrum Master / Team Coach", n: 1, a: 100, on: false }], vac: 0 };
export type WorkDoc = { scn?: string; cal?: Cal; backlog?: BacklogFeature[]; teamCap?: Record<string, TeamCap>; colors?: Record<string, string>; teams: number; caps: Record<string, number>; kn: number; tickets: Ticket[]; artObjs?: ArtObj[]; piHist?: PiHist[]; /** Fields written on the roadmap's epics (virtual epics, by title). */ epm?: Record<string, Record<string, string>>; /** Kanban stage overrides in the tracking tree, by node id. */ stg?: Record<string, number>; miles?: Milestone[]; /** Plan to this share of capacity (0.5–1), as teams plan to 70–80%. */ lf?: number; };
const TC = ["#4a5fe8", "#ff3d8f", "#1fb89a", "#ff8a3d", "#8a5cf5", "#c99a10", "#2aa4d8", "#ef4b4b"];
const KC = { epic: "#4a5fe8", feature: "#14123a", enabler: "#c8372d" };
const TYPES: [TType, string][] = [["epic", "Epic"], ["capability", "Capability"], ["feature", "Feature"], ["story", "Story"]];
const CHILD: Partial<Record<TType, TType>> = { epic: "capability", capability: "feature", feature: "story" };
/** Default colours by type, enablers with an E (design: DEFC); the room's `colors` overrides them. */
const DEFC: Record<string, string> = { epic: "#1f4f6b", capability: "#6e5bc4", feature: "#2a9d8f", story: "#7fb7f0", epicE: "#8e2f2a", capabilityE: "#b23b3b", featureE: "#d4574f", storyE: "#f08c82" };
const HATCH = "repeating-linear-gradient(135deg,rgba(255,255,255,.38) 0 5px,transparent 5px 10px)";
const CRATE = "linear-gradient(90deg,transparent 46%,rgba(20,18,58,.18) 46%,rgba(20,18,58,.18) 54%,transparent 54%)";
/** Dark or white text on a colour, by luminance. */
const ink = (c: string) => { const h = String(c).replace("#", ""), v = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) || 0); return (v[0]! * 299 + v[1]! * 587 + v[2]! * 114) / 1000 > 150 ? "#14123a" : "#fff"; };
const POKER: (string | number)[] = ["?", 1, 2, 3, 5, 8, 13, 21, 40, 100, "∞"];
const ROAM: [string, string, string][] = [["R", "Resolved", "#5ff0e0"], ["O", "Owned", "#ffe14d"], ["A", "Accepted", "#b8e07a"], ["M", "Mitigated", "#ff9fc6"]];
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** A user story sentence split into its three lines: "As a <role>, I <want>, so that <why>". Anything else gives empty lines. */
const splitStory = (text: string) => { const m = /^\s*As an?\s+(.+?),?\s+I\s+(.+?),?\s+so that\s+(.+?)\.?\s*$/is.exec(text); return m ? { role: m[1]!.trim(), want: m[2]!.trim(), why: m[3]!.trim() } : { role: "", want: "", why: "" }; };
const dAdd = (st: string, d: number) => { const x = new Date(`${st}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + d); return x; };
/** The last day of iteration `k` (1-based): the day before the next one starts, or the Friday before when that falls on a weekend. */
const iEnd = (cal: Cal, k: number) => { const x = dAdd(cal.start, k * cal.weeks * 7 - 1), w = x.getUTCDay(); if (w === 6 || w === 0) x.setUTCDate(x.getUTCDate() - (w === 6 ? 1 : 2)); return x; };
const dFmt = (x: Date) => `${MO[x.getUTCMonth()]} ${x.getUTCDate()}`;
const dSpan = (a: Date, b: Date) => `${dFmt(a)} – ${a.getUTCMonth() === b.getUTCMonth() ? b.getUTCDate() : dFmt(b)}`;
const CAL0: Cal = { start: "2026-03-09", weeks: 2, n: 5 };
const EPICS0 = ["GPS", "Follow route", "Stay in lane", "Obey traffic laws", "Mapping software", "Delivery spike"];
const OBJ0: Record<string, string> = { o1: "Increase customer satisfaction", o2: "Optimize operational processes", o3: "Drive higher conversion rates", o4: "Integrate advanced analytics" };
const LINKS0: Record<string, string[]> = { o1: ["Follow route"], o2: ["Mapping software", "Delivery spike"], o3: ["Obey traffic laws"], o4: ["GPS"] };
const CAP0 = [12, 16, 14, 16];
/** The simulations a trainer can seed the teams with (design: `SCN`): the two class handouts, a blank board, or the trainer's own backlog. */
type Scenario = { name: string; blurb: string; feats: string[]; features?: BacklogFeature[]; pios: [string, number, boolean][]; risks: string[]; own?: boolean };
export const SCN: Record<string, Scenario> = {
  alice: { name: "ALICE", blurb: "The autonomous delivery vehicle from the Leading SAFe handout: seven features, their stories and enabler spikes, sized as in the handout.",
    feats: ALICE_FEATURES.map((f) => f.title), features: ALICE_FEATURES, pios: [],
    risks: ["GPS expertise to calculate arrival and travel times", "Test track configured with lines, mock vehicles and heavy loads", "Bandwidth to stream the vehicle position to the mobile app"] },
  geek: { name: "GeekBooks", blurb: "The online bookstore from the Leading SAFe handout: ten features, their stories and enablers, sized as in the handout.",
    feats: GEEKBOOKS_FEATURES.map((f) => f.title), features: GEEKBOOKS_FEATURES,
    pios: [["95% system uptime", 8, true], ["Allow users to choose their preferred shipping method", 7, true], ["Implement a fully functional shipping method", 5, true], ["Updated shopping cart feature", 3, false]], risks: ["Call center training", "UX interface not ready", "Payment vendor rate limit"] },
  av: { name: "Autonomous delivery", blurb: "The SAFe solution roadmap example. Parent epics come from your Roadmap.",
    feats: ["GPS integration", "Route following", "Lane keeping", "Obstacle detection", "Surround cameras", "Self-park", "Traffic law rules", "Delivery tests"],
    pios: [["Selection of mapping software", 8, true], ["Front camera", 6, true], ["Radar components", 5, true], ["Install communications on mule", 4, true], ["Send real-time status", 3, false]], risks: ["Sensor supplier delay", "Test track availability", "Map licence cost"] },
  own: { name: "Your own backlog", blurb: "Upload the feature spreadsheets or a CSV, or pull features and stories from Jira or Azure DevOps.", feats: [], pios: [], risks: [], own: true },
  empty: { name: "Empty trains", blurb: "Blank board for each team. Create your own tickets.", feats: [], pios: [], risks: [] },
};
// Story titles are built from the feature until the handouts bring real stories.
const STORY_T: [string, number][] = [["Model the data for ", 3], ["Build the screen for ", 5], ["Expose the API for ", 5], ["Test end to end: ", 8]];
type Room = Required<Pick<WorkDoc, "scn" | "cal">> & WorkDoc & { msEdit: number | null; msText: string; depFor: string | null; depText: string; depFrom: string; depIter: string; pfEpic: string; pbPaths: any[]; pbW: number; pbH: number; strAll: boolean; lkOpen: string | null; lkAdd: string; rkText: string; reseed: boolean; artObjs: ArtObj[]; piHist: PiHist[]; epm: Record<string, Record<string, string>>; stg: Record<string, number>; artText: string; tObjText: Record<string, string>; tkOpen: Record<string, boolean>; calOpen: boolean; capOpen: boolean; busy: string; note: string; full: boolean; coll: string | null; collText: string; collEn: boolean; en: boolean; draft: number; view: string; sel: string | null; kind: TType; newText: string; parentSel: string; q: string; ghost: { x: number; y: number; id: string } | null; flash: string | null; wire?: { x1: number; y1: number; x2: number; y2: number; ok: boolean; why: string } | null; hot?: string | null; dpop?: DPop | null };
/** The dependency card being written or edited: who needs it (parent), from whom, by when, and a note. */
type DPop = { id: string | null; parent: string; x: number; y: number; title: string; from: string; iter: string; note: string };

function seedRoom(n: number, scn: string, _epics: string[], kn: { n: number }, own?: BacklogFeature[]): Ticket[] {
  const S = SCN[scn], t: Ticket[] = [];
  if (!S) return t;
  const features = S.own ? (own ?? []) : S.features;
  const titles = features ? features.map((f) => f.title) : S.feats;
  if (!titles.length) return t;
  const key = () => `TY-${++kn.n}`;
  if (features) {
    // A handout or uploaded backlog: every feature once, by its own name, with its stories and enablers as
    // written and sized (0 = the team sizes it), all in the freight yard. Features are dealt to the teams in
    // turn; the trainer moves them in Setup. No epic is guessed.
    const fid: string[] = [];
    features.forEach((f, j) => { const id = key(), team = (j % n) + 1; fid.push(id); t.push({ id, type: "feature", title: f.title, team, iter: null, pts: 0 });
      f.stories.forEach((st) => t.push({ id: key(), type: "story", title: st.title, ...(st.enabler ? { en: true } : {}), text: [st.text, st.note ? `Note: ${st.note}` : ""].filter(Boolean).join(" "), parent: id, team, iter: null, pts: st.pts })); });
    // Each risk once, on the feature whose stories talk about it most (bandwidth → the feature with the bandwidth spike).
    const words = (x: string) => new Set(x.toLowerCase().match(/[a-z]{4,}/g) ?? []);
    S.risks.forEach((r, i) => { const rw = words(r); let best = i % features.length, hit = 0;
      features.forEach((f, j) => { const fw = words([f.title, ...f.stories.map((st) => `${st.title} ${st.text ?? ""}`)].join(" ")); const c = [...rw].filter((w) => fw.has(w)).length; if (c > hit) { hit = c; best = j; } });
      t.push({ id: key(), type: "risk", title: r, parent: fid[best], team: (best % n) + 1, iter: null, pts: 0, roam: null }); });
    for (let k = 1; k <= n; k++) S.pios.forEach(([title, bv, c]) => t.push({ id: key(), type: "pio", title, team: k, bv: k % 2 && c ? bv : 0, commit: c, pts: 0, iter: null }));
    return t;
  }
  for (let k = 1; k <= n; k++) {
    const fids: string[] = [], fs: string[] = [];
    // Three features per team, each team starting three further along the list, so teams get different work.
    for (let j = 0; j < Math.min(3, titles.length); j++) { const id = key(), title = titles[((k - 1) * 3 + j) % titles.length]!; fids.push(id); fs.push(title); t.push({ id, type: "feature", title, team: k, iter: j < 2 ? j + 1 : null, pts: 0, ...(j === 2 ? { en: true } : {}) }); }
    for (let j = 0; j < 4; j++) { const [pre, pts] = STORY_T[j]!; t.push({ id: key(), type: "story", title: pre + fs[j % 3]!, parent: fids[j % 3], team: k, iter: j < 2 ? 1 + (j % 2) : j === 2 ? 3 : null, pts: j === 3 ? 0 : pts, ...(j === 2 ? { en: true } : {}) }); }
    if (S.risks.length) t.push({ id: key(), type: "risk", title: S.risks[k % S.risks.length]!, parent: fids[1], team: k, iter: null, pts: 0, roam: null });
    S.pios.forEach(([title, bv, c]) => t.push({ id: key(), type: "pio", title, team: k, bv: k % 2 && c ? bv : 0, commit: c, pts: 0, iter: null }));
  }
  return t;
}

/**
 * The room in two modes. "class": the PI planning simulation a class runs, with team PI objectives
 * (BV, ABV, the predictability stamp) and nothing above the teams. "template": the full board for a
 * workspace or a board made from the PI planning room template: ART PI objectives with the roll-up,
 * the predictability report and the epic view too.
 */
export function PlanningRoomPage({ docKey = "planning-room", mode = "template" }: { docKey?: DocKey; mode?: "class" | "template" } = {}) {
  const isClass = mode === "class";
  const { doc, loaded, save, saveSlice, error, remote, live } = useDoc<WorkDoc>(docKey);
  const me = useMe();
  // A student (by link) saves their team's part of the room; the trainer may save the room whole.
  const guest = !!me.data?.principal.guestBoardId;
  const road = useDocOnce<RoadmapDoc>("roadmap");
  const okr = useDocOnce<OkrDoc>("okr-board");
  const [s, setS] = useState<Room | null>(null);
  // The strings of the ART planning board run between cards the browser has laid out: measured after
  // every render and kept only when they changed, so the page never loops.
  const pbLinksRef = useRef<{ from: string; to: string; color: string }[]>([]);
  const pbJson = useRef<string>("");
  useEffect(() => {
    const measure = () => {
      const w = document.querySelector("[data-pbwrap]");
      const links = pbLinksRef.current;
      if (!w) { if (pbJson.current !== "[]") { pbJson.current = "[]"; setS((t) => (t && t.pbPaths.length ? { ...t, pbPaths: [] } : t)); } return; }
      const R = w.getBoundingClientRect();
      const pos = (k: string) => { const el = w.querySelector(`[data-pb="${k}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return { l: r.left - R.left, r: r.right - R.left, cy: (r.top + r.bottom) / 2 - R.top, cx: (r.left + r.right) / 2 - R.left }; };
      const out = links.map((L) => { const a = pos(L.from), b = pos(L.to); if (!a || !b) return null; const right = b.cx >= a.cx, x1 = right ? a.r : a.l, x2 = right ? b.l : b.r, y1 = a.cy, y2 = b.cy, same = Math.abs(x2 - x1) < 30, k = same ? 46 : Math.max(30, Math.abs(x2 - x1) * 0.45), sx = right || same ? 1 : -1, ax = same ? a.r : x1, bx = same ? b.r : x2;
        return { d: `M ${ax.toFixed(1)} ${y1.toFixed(1)} C ${(ax + sx * k).toFixed(1)} ${y1.toFixed(1)}, ${(bx - (same ? -k : sx * k)).toFixed(1)} ${y2.toFixed(1)}, ${bx.toFixed(1)} ${y2.toFixed(1)}`, x2: bx.toFixed(1), y2: y2.toFixed(1), c: L.color }; }).filter(Boolean);
      const j = `${JSON.stringify(out)}${w.scrollWidth}x${w.scrollHeight}`;
      if (j !== pbJson.current) { pbJson.current = j; setS((t) => (t ? { ...t, pbPaths: out, pbW: w.scrollWidth, pbH: w.scrollHeight } : t)); }
    };
    measure();
    window.addEventListener("resize", measure);
    const t1 = setTimeout(measure, 500), t2 = setTimeout(measure, 1500);
    return () => { window.removeEventListener("resize", measure); clearTimeout(t1); clearTimeout(t2); };
  });
  // Esc folds the stack, then the waybill; Enter unfolds the selected ticket; ← → step through the team.
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const tag = ((e.target as HTMLElement)?.tagName || "").toLowerCase(), typing = tag === "input" || tag === "textarea" || tag === "select";
      setS((t) => {
        if (!t) return t;
        if (e.key === "Escape" && t.coll) return { ...t, coll: null };
        if (e.key === "Escape" && t.full) return { ...t, full: false };
        if (typing) return t;
        if (e.key === "Enter" && t.sel && !t.full) return { ...t, full: true };
        if (t.full && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
          const cur = t.tickets.find((x) => x.id === t.sel);
          if (!cur) return t;
          const peers = t.tickets.filter((x) => x.team === cur.team && x.type !== "pio"), i = peers.findIndex((x) => x.id === cur.id);
          const n = peers[(i + (e.key === "ArrowRight" ? 1 : -1) + peers.length) % peers.length];
          return n ? { ...t, sel: n.id } : t;
        }
        return t;
      });
    };
    window.addEventListener("keydown", kd);
    return () => window.removeEventListener("keydown", kd);
  }, []);
  useEffect(() => {
    if (loaded && road !== undefined && okr !== undefined && !s) setS({ scn: doc?.scn && SCN[doc.scn] ? doc.scn : "geek", cal: doc?.cal ?? CAL0, backlog: doc?.backlog, teamCap: doc?.teamCap, colors: doc?.colors ?? {}, calOpen: false, capOpen: false, busy: "", note: "", full: false, coll: null, collText: "", collEn: false, en: false, teams: doc?.teams ?? 0, tickets: doc?.tickets ?? [], caps: doc?.caps ?? {}, kn: doc?.kn ?? 100, draft: doc?.teams || 4, view: "yard", sel: null, kind: "story", newText: "", parentSel: "", q: "", ghost: null, flash: null, artObjs: doc?.artObjs ?? [], piHist: doc?.piHist ?? [], epm: doc?.epm ?? {}, stg: doc?.stg ?? {}, artText: "", tObjText: {}, tkOpen: {}, ...(doc?.miles ? { miles: doc.miles } : {}), msEdit: null, msText: "", depFor: null, depText: "", depFrom: "", depIter: "1", pfEpic: "", pbPaths: [], pbW: 0, pbH: 0, strAll: false, lkOpen: null, lkAdd: "", rkText: "", reseed: false, ...(doc?.lf ? { lf: doc.lf } : {}) });
  }, [loaded, doc, road, okr, s]);
  // Saving, light and safe for many people at once: inside a team, only that team's tickets, capacity
  // cells and capacity sheet go out (a few kilobytes, merged on the server); the whole room goes out
  // only for a change to the room itself (scenario, calendar, backlog, colours, team count), and
  // only from the trainer.
  const lastGlobal = useRef<string>("");
  // A document that arrived from the server and is not yet in `s`: no save until it is, or the page
  // would push its stale state back over what someone else just did.
  const applied = useRef(0);
  useEffect(() => {
    if (!s || !s.teams || applied.current !== remote) return;
    const inTeam = s.view === "yard" || s.view === "setup" || s.view === "objs" || s.view === "pred" ? null : +s.view;
    const global = JSON.stringify([s.scn, s.cal, s.backlog, s.colors, s.teams, s.artObjs, s.piHist, s.epm, s.stg, s.miles, s.lf]);
    const globalChanged = lastGlobal.current !== "" && lastGlobal.current !== global;
    lastGlobal.current = global;
    // The room itself changed (set up, calendar, scenario, colours, team count): the whole room goes, from the trainer.
    if ((globalChanged || !doc?.teams) && !guest) {
      save({ scn: s.scn, cal: s.cal, ...(s.backlog ? { backlog: s.backlog } : {}), ...(s.teamCap ? { teamCap: s.teamCap } : {}), ...(s.colors && Object.keys(s.colors).length ? { colors: s.colors } : {}), teams: s.teams, tickets: s.tickets, caps: s.caps, kn: s.kn, ...(s.artObjs.length ? { artObjs: s.artObjs } : {}), ...(s.piHist.length ? { piHist: s.piHist } : {}), ...(Object.keys(s.epm).length ? { epm: s.epm } : {}), ...(Object.keys(s.stg).length ? { stg: s.stg } : {}), ...(s.miles ? { miles: s.miles } : {}), ...(s.lf ? { lf: s.lf } : {}) });
      return;
    }
    // The teams whose part changed since the room last came from the server (inside a team, that team).
    const was = new Map((doc?.tickets ?? []).map((t) => [t.id, t]));
    const touched = new Set<number>();
    // A dependency this team needs (another team delivers it) is this team's to edit: it rides along by id.
    const need = (t: Ticket | undefined) => !!inTeam && !!t && t.type === "dep" && t.team !== inTeam && (s.tickets.find((p) => p.id === t.parent) ?? was.get(t.parent ?? ""))?.team === inTeam;
    for (const t of s.tickets) if (!inTeam || t.team === inTeam || t.team === 0) { const w = was.get(t.id); if (!w || JSON.stringify(w) !== JSON.stringify(t)) touched.add(t.team); }
    const drops = [...was.values()].filter((w) => need(w) && !s.tickets.some((t) => t.id === w.id)).map((w) => w.id);
    for (const [id, w] of was) if (!s.tickets.some((t) => t.id === id) && !drops.includes(id)) touched.add(w.team);
    for (const k of Object.keys(s.caps)) if (s.caps[k] !== doc?.caps?.[k]) touched.add(Number(k.split(":")[0]));
    for (const k of Object.keys(doc?.caps ?? {})) if (!(k in s.caps)) touched.add(Number(k.split(":")[0]));
    for (const k of Object.keys(s.teamCap ?? {})) if (JSON.stringify(s.teamCap?.[k]) !== JSON.stringify(doc?.teamCap?.[k])) touched.add(Number(k));
    const slice = (team: number) => ({ tickets: s.tickets.filter((t) => t.team === team || t.team === 0), caps: Object.fromEntries(Object.entries(s.caps).filter(([k]) => k.startsWith(`${team}:`))), ...(s.teamCap?.[String(team)] ? { teamCap: s.teamCap[String(team)] } : {}), kn: s.kn });
    // A ticket made here for another team (a dependency this team needs from them) rides with this team's slice as an addition.
    const adds = inTeam ? s.tickets.filter((t) => t.team !== inTeam && t.team !== 0 && (!was.has(t.id) || (need(t) && JSON.stringify(was.get(t.id)) !== JSON.stringify(t)))) : [];
    if (adds.length || drops.length) { touched.add(inTeam!); adds.forEach((t) => touched.delete(t.team)); }
    const teams = [...touched].filter((n) => Number.isFinite(n) && n >= 0);
    if (!teams.length) return;
    // The backlog alone (team 0) rides with any team; with nothing else touched it goes as its own slice.
    for (const n of teams.includes(0) && teams.length > 1 ? teams.filter((n) => n !== 0) : teams) saveSlice(n, n === inTeam && (adds.length || drops.length) ? { ...slice(n), ...(adds.length ? { adds } : {}), ...(drops.length ? { drops } : {}) } : slice(n));
  }, [s, save, saveSlice, guest, doc, remote]);
  // Someone else's change arrived (another team, the trainer): take the room as the server has it,
  // keeping what is only on this screen (the view, the selection, open panels).
  useEffect(() => {
    applied.current = remote;
    if (!remote || !doc) return;
    lastGlobal.current = JSON.stringify([doc.scn && SCN[doc.scn] ? doc.scn : "geek", doc.cal ?? CAL0, doc.backlog, doc.colors ?? {}, doc.teams ?? 0, doc.artObjs ?? [], doc.piHist ?? [], doc.epm ?? {}, doc.stg ?? {}, doc.miles, doc.lf]);
    setS((t) => (t ? { ...t, scn: doc.scn && SCN[doc.scn] ? doc.scn : t.scn, cal: doc.cal ?? t.cal, backlog: doc.backlog, teamCap: doc.teamCap, colors: doc.colors ?? {}, teams: doc.teams ?? 0, tickets: doc.tickets ?? [], caps: doc.caps ?? {}, kn: Math.max(t.kn, doc.kn ?? 0), artObjs: doc.artObjs ?? [], piHist: doc.piHist ?? [], epm: doc.epm ?? {}, stg: doc.stg ?? {}, miles: doc.miles, lf: doc.lf, sel: t.sel && !(doc.tickets ?? []).some((x) => x.id === t.sel) ? null : t.sel } : t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remote]);
  if (!s) return <Loading error={error ? new ApiFailure(0, "ERROR", error) : null} />;
  const set = (fn: (t: Room) => Partial<Room>) => setS((t) => (t ? { ...t, ...fn(t) } : t));
  const fromRoad = (road?.items ?? []).filter((i) => i.placed && i.type === "epic").map((i) => i.title);
  const epics = fromRoad.length ? fromRoad : EPICS0;
  const objs: Record<string, string> = okr?.objs ? Object.fromEntries(okr.objs.map((o) => [o.id, o.title])) : OBJ0;
  const links = okr?.links ?? LINKS0;
  const N = s.teams || 0, cur = s.view === "yard" || s.view === "setup" || s.view === "objs" || s.view === "pred" ? null : +s.view, ct = cur || 1;
  const by: Record<string, Ticket> = {};
  s.tickets.forEach((x) => (by[x.id] = x));
  // A roadmap epic has no ticket of its own: selected from the tracking tree it is a virtual epic ("E:<title>") whose fields live in `epm`.
  const selT: Ticket | undefined = s.sel ? (by[s.sel] ?? (s.sel.startsWith("E:") ? { id: s.sel, type: "epic" as TType, title: s.sel.slice(2), team: ct, parent: "", pts: 0, iter: null, f: s.epm[s.sel.slice(2)] ?? {} } : undefined)) : undefined;
  const virt = !!selT && selT.id.startsWith("E:");
  const upd = (id: string, patch: Partial<Ticket>) => set((t) => ({ tickets: t.tickets.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  // Colour by type and enabler flag, the room's own colours first (design: col()).
  const col = (t: { type: TType; en?: boolean }) => { const k = t.type + (t.en ? "E" : ""); return s.colors?.[k] ?? DEFC[k] ?? "#14123a"; };
  const setF = (id: string, k: string, v: string) => {
    if (id.startsWith("E:")) { const nm = id.slice(2); set((t) => ({ epm: { ...t.epm, [nm]: { ...(t.epm[nm] ?? {}), [k]: v } } })); return; }
    set((t) => ({ tickets: t.tickets.map((x) => (x.id !== id ? x : k === "note" ? { ...x, note: v } : { ...x, f: { ...(x.f ?? {}), [k]: v } })) }));
  };
  type FDef = { k: string; label: string; ph: string; area: boolean; rows: number };
  // The waybill's form per type: the story's As a / I want / So that, the feature's benefit hypothesis, the epic hypothesis statement, the capability; enablers add what they enable.
  const formDefs = (t: Ticket): FDef[] => {
    const A = (k: string, label: string, ph: string, rows = 3): FDef => ({ k, label, ph, area: true, rows }), L = (k: string, label: string, ph: string): FDef => ({ k, label, ph, area: false, rows: 1 });
    let d: FDef[] = ({
      story: [L("role", "AS A", "who is the user or role?"), L("want", "I WANT", "what do they need to do?"), L("why", "SO THAT", "what value do they get?"), A("ac", "ACCEPTANCE", "Given … When … Then …", 3)],
      feature: [A("hyp", "BENEFIT HYPOTHESIS", "We believe that [this feature] will deliver [benefit]. We will know we are right when [measurable signal].", 3), A("obj", "OBJECTIVES", "Which PI objective or business outcome does this serve?", 2), A("ac", "ACCEPTANCE", "Given … When … Then …", 3)],
      epic: [L("for", "FOR", "target customer"), L("who", "WHO", "need or problem"), L("the", "THE", "name of the solution"), L("isa", "IS A", "product category"), L("that", "THAT", "key benefit"), L("unlike", "UNLIKE", "current alternative"), L("sol", "OUR SOLUTION", "what makes it different"), A("mvp", "MVP", "Smallest thing that tests the hypothesis", 2), A("ind", "LEADING INDICATORS", "What will tell us early that the hypothesis holds", 2)],
      capability: [A("desc", "WHAT IT ENABLES", "The solution-level behavior this unlocks", 2), A("hyp", "BENEFIT HYPOTHESIS", "We believe … will deliver … We will know when …", 2), A("ac", "ACCEPTANCE", "Given … When … Then …", 2)],
    } as Record<string, FDef[]>)[t.type] ?? [];
    if (t.en) d = [A("enwhy", "WHAT IT ENABLES", "The architecture, infrastructure or learning the team needs before delivering value", 2), ...d];
    return [...d, A("note", "NOTES", "Anything else the team should know", 3)];
  };
  const flashIt = (id: string) => { set(() => ({ flash: id })); setTimeout(() => set(() => ({ flash: null })), 2200); };
  const start = () => { const n = s.draft; const kn = { n: s.kn }; const tickets = s.teams ? s.tickets.filter((t) => t.team <= n) : seedRoom(n, s.scn, epics, kn, s.backlog); if (!tickets.length && SCN[s.scn]?.own) { set(() => ({ note: "Upload a backlog or pull one from a tracker first." })); return; } set((t) => ({ teams: n, tickets, kn: kn.n, view: t.teams ? "yard" : "setup", sel: null, note: t.teams ? "" : "Now hand out the features: pick a team for each one, then go to the planning room." })); };
  // The trainer's own backlog: spreadsheets or CSV parsed by the API, or a tracker's features and stories.
  const storyCount = (fs: BacklogFeature[]) => fs.reduce((a, f) => a + f.stories.length, 0);
  const upload = async (files: FileList | null) => {
    if (!files || !files.length) return;
    const list = Array.from(files), n = list.length;
    set(() => ({ busy: "Reading…", note: "" }));
    try {
      const body = { files: await Promise.all(list.map(async (f) => ({ fileName: f.name, contentBase64: toB64(await f.arrayBuffer()) }))) };
      const r = await api<{ features: BacklogFeature[] }>("POST", "/v1/planning/backlog", body);
      set(() => ({ backlog: r.features, scn: "own", busy: "", note: `${r.features.length} features · ${storyCount(r.features)} stories from ${n} file${n > 1 ? "s" : ""}.` }));
    } catch (e) {
      set(() => ({ busy: "", note: (e as ApiFailure).message }));
    }
  };
  const pull = async (system: "jira" | "ado") => {
    set(() => ({ busy: `Pulling from ${system === "jira" ? "Jira" : "Azure DevOps"}…`, note: "" }));
    try {
      const r = await api<{ features: BacklogFeature[]; items: number }>("GET", `/v1/planning/backlog/${system}`);
      set(() => ({ backlog: r.features, scn: "own", busy: "", note: `${r.features.length} features · ${storyCount(r.features)} stories from ${r.items} work items.` }));
    } catch (e) {
      set(() => ({ busy: "", note: (e as ApiFailure).message }));
    }
  };
  // The PI calendar: iteration i runs from start + (i-1) weeks to the Friday of its last week; the last iteration is IP.
  const cal = s.cal, iters = Array.from({ length: cal.n }, (_, k) => k + 1);
  const iName = (i: number) => (i === cal.n ? "IP iteration" : `Iteration ${i}`);
  const iDates = (i: number) => dSpan(dAdd(cal.start, (i - 1) * cal.weeks * 7), iEnd(cal, i));
  const defCap = (i: number) => (i === cal.n ? 16 : (CAP0[i - 1] ?? 16));
  const setCal = (p: Partial<Cal>) => set((t) => { const c = { ...t.cal, ...p }; c.n = Math.max(3, Math.min(7, c.n)); return { cal: c, tickets: t.tickets.map((x) => (x.iter && x.iter > c.n ? { ...x, iter: null } : x)) }; });
  // What is under the pointer on the ART planning board: a card, and the team row and column of the cell.
  const targetAt = (x: number, y: number) => {
    const els = typeof document === "undefined" ? [] : document.elementsFromPoint(x, y);
    const card = els.map((n) => n.closest?.("[data-pb]")).find(Boolean) as Element | undefined, cell = els.map((n) => n.closest?.("[data-row]")).find(Boolean) as Element | undefined;
    const dock = els.map((n) => n.closest?.("[data-dock]")).find(Boolean) as Element | undefined, zone = els.map((n) => n.closest?.("[data-drop]")).find(Boolean) as Element | undefined;
    return { pb: card?.getAttribute("data-pb") ?? null, row: cell?.getAttribute("data-row") ?? null, col: cell?.getAttribute("data-drop") ?? null, dock: dock?.getAttribute("data-dock") ?? null, zone: zone?.getAttribute("data-drop") ?? null };
  };
  const provider = (row: string): { team: number; svc: "ux" | "arch" | undefined } => (/^\d+$/.test(row) ? { team: +row, svc: undefined } : { team: 0, svc: row as "ux" | "arch" });
  const rowName = (row: string) => (/^\d+$/.test(row) ? (s.teams && +row ? `Team ${row}` : "The backlog") : row === "ux" ? "UX" : "Sys Arch");
  const drag = (e: React.PointerEvent, id: string) => {
    if (e.button) return;
    const x0 = e.clientX, y0 = e.clientY;
    let moved = false;
    // Keep the pointer even when the chip re-renders under it (live updates) or the finger leaves it.
    try { (e.currentTarget as Element).setPointerCapture?.(e.pointerId); } catch { /* not capturable */ }
    let py = y0;
    // Near the top or bottom of the window the page scrolls, so a far team row is in reach.
    const tick = window.setInterval(() => { if (moved) { const d = py > window.innerHeight - 70 ? 22 : py < 90 ? -22 : 0; if (d) window.scrollBy(0, d); } }, 30);
    const mv = (ev: PointerEvent) => { py = ev.clientY; if (!moved && Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 5) return; moved = true; set(() => ({ ghost: { x: ev.clientX + 10, y: ev.clientY + 10, id } })); };
    const cancel = () => { window.clearInterval(tick); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel); set(() => ({ ghost: null })); };
    const up = (ev: PointerEvent) => {
      window.clearInterval(tick);
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      set(() => ({ ghost: null, sel: id }));
      if (!moved) return;
      // On the ART planning board a dependency or risk card moves between teams too, and dropped on
      // a feature it hangs on that feature instead.
      const tk = by[id];
      if (tk && (tk.type === "dep" || tk.type === "risk")) {
        const at = targetAt(ev.clientX, ev.clientY);
        if (at.pb?.startsWith("f:")) { if (at.pb.slice(2) !== tk.parent) { upd(id, { parent: at.pb.slice(2) }); flashIt(id); set(() => ({ note: `${tk.type === "dep" ? "Dependency" : "Risk"} now strung to ${by[at.pb!.slice(2)]?.title ?? "that feature"}.` })); } return; }
        if (at.dock && tk.type === "dep") {
          const pv = provider(at.dock), ow = by[tk.parent ?? ""]?.team;
          if (!pv.svc && pv.team === ow) { set(() => ({ note: `${rowName(at.dock!)} owns this work: a dependency comes from another team.` })); return; }
          upd(id, { team: pv.team, svc: pv.svc }); flashIt(id); set(() => ({ note: `${tk.title} now comes from ${rowName(at.dock!)}.` })); return;
        }
        if (at.row && at.col && tk.type === "dep") {
          const pv = provider(at.row), ff = featOfT(tk.parent);
          if (ff && !pv.svc && pv.team === ff.team) { set(() => ({ note: `${rowName(at.row!)} owns ${ff.title}: a dependency comes from another team.` })); return; }
          upd(id, { team: pv.team, svc: pv.svc, iter: at.col.startsWith("w:") ? +at.col.slice(2) : null }); flashIt(id); return;
        }
      }
      const z = document.elementsFromPoint(ev.clientX, ev.clientY).map((n) => n.closest && n.closest("[data-drop]")).find(Boolean) as Element | undefined;
      if (!z) return;
      const d = z.getAttribute("data-drop")!;
      if (d === "backlog") moveTeam(id, 0);
      else if (d !== "yard" && by[id] && by[id]!.type !== "story" && by[id]!.type !== "risk" && by[id]!.type !== "dep") set(() => ({ note: "Only stories and enabler stories go on an iteration. Features stay in the freight yard: open the ▤ stack and plan their stories." }));
      else upd(id, { iter: d === "yard" ? null : +d.split(":")[1]! });
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
  };
  const key = () => `TY-${s.kn + 1}`;
  const addT = (parent: string) => {
    const title = s.newText.trim();
    if (!title) return;
    const team = cur ?? 1, id = key();
    const t: Ticket = { id, type: s.kind, title, parent: parent || "", team, iter: null, pts: 0 };
    if (s.kind === "risk") t.roam = null;
    else if (s.kind === "pio") (t.bv = 0), (t.commit = true), (t.parent = "");
    else if (s.en) t.en = true;
    set((x) => ({ tickets: [...x.tickets, t], kn: x.kn + 1, newText: "", view: String(team), sel: id }));
    flashIt(id);
  };
  const epicObj = (title: string) => { const id = Object.keys(links).find((k) => (links[k] ?? []).includes(title)); return id ? { id, title: objs[id] ?? id } : null; };
  const teamOf = (n: number) => (n === 0 ? { name: "ART backlog", color: "#8a8a99" } : { name: `Team ${n}`, color: TC[(n - 1) % 8]! });
  const where = (t: Ticket) => (t.type === "dep" ? `${t.svc === "ux" ? "UX" : t.svc === "arch" ? "Sys Arch" : `Team ${t.team}`} · dependency · ${t.iter ? iName(t.iter) : "Next PI"}` : t.type === "pio" ? `Team ${t.team} · PI objective` : `Team ${t.team} · ${t.iter ? iName(t.iter) : "Freight yard"}`);
  // Points per full-time member per iteration: 8 for two weeks (ten days less two for meetings), scaled to the iteration length.
  const perPerson = Math.max(1, cal.weeks * 5 - 2);
  const capPts = (tc: TeamCap) => Math.max(0, Math.round((tc.rows.reduce((a, r) => a + (r.on ? (+r.n || 0) * perPerson * ((+r.a || 0) / 100) : 0), 0) - (+tc.vac || 0)) * 10) / 10);
  const teamCapOf = (n: number) => { const tc = s.teamCap?.[String(n)]; return tc ? Math.round(capPts(tc)) : undefined; };
  const capOf = (n: number, i: number) => s.caps[`${n}:${i}`] ?? teamCapOf(n) ?? defCap(i);
  const loadOf = (n: number, i: number) => s.tickets.filter((t) => t.team === n && t.type === "story" && t.iter === i).reduce((a, t) => a + t.pts, 0);
  // The load factor: teams plan to a share of capacity (70–80%) and keep the rest for the unexpected. The
  // planned target is worked out from it rather than written on a sticky.
  const lf = s.lf ?? 1, tgtOf = (n: number, i: number) => Math.round(capOf(n, i) * lf);
  // The confidence vote, one tally per team (how many people raised 1–5 fingers), kept with the team's
  // capacities so every team records its own; the ART's vote is the average of everyone's.
  const votes = (n: number) => [1, 2, 3, 4, 5].map((f) => s.caps[`${n}:conf${f}`] ?? 0);
  const voteAvg = (vs: number[]) => { const c = vs.reduce((a, b) => a + b, 0); return c ? vs.reduce((a, b, k) => a + b * (k + 1), 0) / c : 0; };
  // What a PI objective is delivered by: the features and stories linked to it, and what they carry.
  const lkOf = (p: Ticket) => (p.links ?? []).map((id) => s.tickets.find((t) => t.id === id)).filter((t): t is Ticket => !!t);
  const lkStories = (p: Ticket) => { const L = lkOf(p), ids = new Set(L.map((t) => t.id)); return s.tickets.filter((t) => t.type === "story" && (ids.has(t.id) || (t.parent && ids.has(t.parent)))); };
  const pioOf = (id: string) => s.tickets.filter((p) => p.type === "pio" && (p.links ?? []).includes(id));
  const checks = (n: number): [string, boolean][] => {
    const T = s.tickets.filter((t) => t.team === n), pio = T.filter((t) => t.type === "pio"), rk = T.filter((t) => t.type === "risk");
    return [["Every story is on a wagon", T.some((t) => t.type === "story") && T.filter((t) => t.type === "story").every((t) => t.iter)], ["No wagon over capacity", iters.every((i) => loadOf(n, i) <= capOf(n, i))], ["Every story is sized", T.some((t) => t.type === "story") && T.filter((t) => t.type === "story").every((t) => t.pts > 0)], ["Every objective has business value", pio.length > 0 && pio.every((t) => (t.bv ?? 0) > 0)], ["Every risk is ROAMed", rk.length > 0 && rk.every((t) => t.roam)]];
  };
  const lineage = (t: Ticket) => {
    const out: { kind: string; key: string; title: string; meta: string; color: string; id: string | null }[] = [];
    let c: Ticket | undefined = t;
    while (c) {
      out.unshift({ kind: (c.en ? "ENABLER " : "") + ({ story: "STORY", feature: "FEATURE", capability: "CAPABILITY", epic: "EPIC", risk: "RISK", pio: "PI OBJECTIVE", dep: "DEPENDENCY" } as Record<string, string>)[c.type]!, key: c.id, title: c.title, meta: where(c), color: c.type === "risk" ? "#f8a08a" : col(c), id: c.id });
      // A feature (or capability, or epic) whose parent is a Roadmap epic by title rather than a ticket.
      if ((c.type === "feature" || c.type === "capability" || c.type === "epic") && !(c.parent && by[c.parent]) && (c.type === "feature" || c.parent)) {
        const ob = epicObj(c.parent ?? "");
        out.unshift({ kind: "EPIC", key: "", title: c.parent || "No epic", meta: "On the Roadmap · shared by every team", color: col({ type: "epic" }), id: null });
        out.unshift(ob ? { kind: "OBJECTIVE", key: "", title: ob.title, meta: "On the OKR board", color: "#7bd34f", id: null } : { kind: "OBJECTIVE", key: "", title: "Not linked to an objective", meta: "Link it on the OKR board", color: "#fff", id: null });
        break;
      }
      c = c.parent ? by[c.parent] : undefined;
    }
    return out;
  };
  const out = (n: Ticket) => ({ outline: s.sel === n.id ? "3px solid #ff3d8f" : "none", anim: s.flash === n.id ? "glow .7s 3" : "none" });
  const T = s.tickets.filter((t) => t.team === ct);
  const goTicket = (t: Ticket) => () => { set(() => ({ view: String(t.team), sel: t.id })); flashIt(t.id); };
  // Valid parents by type: capabilities under epics (Roadmap or ticket), features under epics or capabilities, stories under this team's features, risks on this team's features or stories.
  const epicS = epics.map((e) => ({ id: e, t: e })), epicT = s.tickets.filter((t) => t.type === "epic").map((t) => ({ id: t.id, t: `Epic · ${t.title}` })), capT = s.tickets.filter((t) => t.type === "capability").map((t) => ({ id: t.id, t: `Capability · ${t.title}` }));
  const parentList = (t: Ticket) => { const b = t.type === "capability" ? [...epicS, ...epicT] : t.type === "feature" ? [...epicS, ...epicT, ...capT] : t.type === "story" ? s.tickets.filter((x) => x.type === "feature" && x.team === t.team).map((x) => ({ id: x.id, t: `Feature · ${x.title}` })) : t.type === "risk" ? s.tickets.filter((x) => (x.type === "feature" || x.type === "story") && x.team === t.team).map((x) => ({ id: x.id, t: `${x.type} · ${x.title}` })) : []; return [{ id: "", t: "— Unlinked —" }, ...b]; };
  const parentOpts = s.kind === "capability" ? [...epicS, ...epicT] : s.kind === "feature" ? [...epicS, ...epicT, ...capT] : s.kind === "story" ? T.filter((t) => t.type === "feature").map((t) => ({ id: t.id, t: t.title })) : s.kind === "epic" ? [] : [{ id: "", t: "Nothing" }, ...T.filter((t) => t.type === "feature" || t.type === "story").map((t) => ({ id: t.id, t: t.title }))];
  const ps = parentOpts.some((o) => o.id === s.parentSel) ? s.parentSel : (parentOpts[0]?.id ?? "");
  const rail = Array.from({ length: N }, (_, k) => k + 1).map((n) => { const tm = teamOf(n), c = checks(n).filter((x) => x[1]).length; return { name: tm.name, color: tm.color, checks: `${c}/5`, bg: cur === n ? "#14123a" : "#fff", fg: cur === n ? "#fff" : "#14123a", go: () => set(() => ({ view: String(n), sel: null })) }; });
  const q = s.q.trim().toLowerCase();
  const results = q ? s.tickets.filter((t) => `${t.id} ${t.title}`.toLowerCase().includes(q)).slice(0, 7).map((t) => ({ key: t.id, title: t.title, color: t.type === "risk" ? "#f8a08a" : col(t), where: `T${t.team}${t.iter ? ` · It ${t.iter}` : ""}`, go: () => { set(() => ({ q: "", view: String(t.team), sel: t.id })); flashIt(t.id); } })) : [];
  const yard = Array.from({ length: N }, (_, k) => k + 1).map((n) => {
    const tm = teamOf(n), TT = s.tickets.filter((t) => t.team === n), ch = checks(n).filter((x) => x[1]).length, rk = TT.filter((t) => t.type === "risk"), open = rk.filter((r) => !r.roam).length;
    let lt = 0, cp = 0;
    const cars = iters.map((i) => { const l = loadOf(n, i), c = capOf(n, i); lt += l; cp += c; return { h: Math.min(100, c ? (l / c) * 100 : 0), bg: l > c ? "#ef4b4b" : tm.color }; });
    return { name: tm.name, color: tm.color, checks: `${ch}/5`, chkBg: ch === 5 ? "#5ff0e0" : "#eef2f7", cars, load: lt, cap: cp, features: TT.filter((t) => t.type === "feature").length, stories: TT.filter((t) => t.type === "story").length, risks: open ? `${open} open risk${open > 1 ? "s" : ""}` : rk.length ? "risks ROAMed" : "no risks yet", riskColor: open ? "#c8372d" : "#2f7d1f", prog: ch * 20, go: () => set(() => ({ view: String(n), sel: null })) };
  });
  const shared = epics.map((e) => {
    const fs = s.tickets.filter((t) => t.type === "feature" && t.parent === e), tms = [...new Set(fs.map((f) => f.team))].sort((a, b) => a - b), ob = epicObj(e);
    const pts = s.tickets.filter((t) => t.type === "story" && fs.some((f) => f.id === t.parent)).reduce((a, t) => a + t.pts, 0);
    return { title: e, obj: ob ? `→ ${ob.title}` : "No objective linked", pts, none: !tms.length, teams: tms.map((n) => ({ label: `Team ${n} · ${fs.filter((f) => f.team === n).length}`, color: teamOf(n).color, go: () => set(() => ({ view: String(n) })) })) };
  });
  const tm = teamOf(ct);
  const sz = (t: Ticket) => t.est || (t.pts ? t.pts : "?");
  const fcOf = (st: Ticket) => { const f = st.parent ? by[st.parent] : undefined; return f ? col(f) : "#14123a"; };
  const kidsN = (id: string) => s.tickets.filter((x) => x.parent === id).length;
  const isCard = (t: Ticket) => t.type === "epic" || t.type === "capability" || t.type === "feature";
  // A flag or yard card: type colour, hatch and ⚙ for enablers, a ▤ n badge that opens the stack of its children.
  // What a chip says without opening it: a story's sentence, a feature's or epic's hypothesis, an enabler's purpose.
  const preview = (t: Ticket) => {
    const f = t.f ?? {};
    if (t.type === "story") return t.en ? (f.enwhy || f.why || "") : f.role || f.want || f.why ? `As a ${f.role || "…"}, I can ${f.want || "…"} so that ${f.why || "…"}` : "";
    if (t.type === "pio") return t.commit === false ? "Uncommitted objective" : "Committed objective";
    if (t.type === "risk") return t.roam ? `ROAM: ${ROAM.find((r) => r[0] === t.roam)?.[1] ?? t.roam}` : "Not ROAMed yet";
    return f.hyp || f.desc || f.enwhy || (t.type === "epic" && f.for ? `For ${f.for} who ${f.who || "…"}: ${f.that || ""}` : "");
  };
  const short = (x: string, n = 90) => (x.length > n ? `${x.slice(0, n - 1).trimEnd()}…` : x);
  // Hands a ticket to another team with everything under it; it lands in that team's freight yard.
  const moveTeam = (id: string, to: number, stay = false) => {
    const root = by[id];
    if (!root || !Number.isFinite(to) || to === root.team) return;
    const under = new Set<string>([id]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const x of s.tickets) if (x.type !== "dep" && x.parent && under.has(x.parent) && !under.has(x.id)) (under.add(x.id), (grew = true));
    }
    set((t) => ({ tickets: t.tickets.map((x) => (under.has(x.id) ? { ...x, team: to, iter: null } : x)), ...(stay ? {} : { view: to ? String(to) : "yard", sel: id, flash: id }) }));
  };
  const teamPick = (t: Ticket) => ({ teamOpts: [{ id: "0", t: "ART backlog · no team" }, ...Array.from({ length: N }, (_, k) => ({ id: String(k + 1), t: teamOf(k + 1).name }))], teamVal: String(t.team), setTeam: (e: React.ChangeEvent<HTMLSelectElement>) => moveTeam(t.id, Number(e.target.value)), canTeam: t.type !== "story" && t.type !== "pio" && t.team === 0 });
  const mkCard = (t: Ticket) => { const c = col(t), n = kidsN(t.id), pv = preview(t); return { key: t.id, t: t.title, color: c, bg: c, fg: ink(c), img: t.en ? HATCH : "none", en: t.en ? "⚙ " : "", hasKids: n > 0, n, sub: short(pv), hint: `${t.id} · ${t.title}${pv ? `\n${pv}` : ""}`, ...teamPick(t), open: () => set(() => ({ coll: t.id })), stop: (e: React.SyntheticEvent) => e.stopPropagation(), down: (e: React.PointerEvent) => drag(e, t.id), pb: `f:${t.id}`, canConn: t.type === "feature", conn: (e: React.PointerEvent) => connect(e, t), ...out(t) }; };
  const mkStory = (t: Ticket) => { const pv = preview(t); return { key: t.id, t: t.title, pts: sz(t), w: t.pts >= 8 ? 100 : t.pts >= 3 ? 66 : 50, fc: fcOf(t), bg: col(t), fg: ink(col(t)), img: t.en ? HATCH : CRATE, sub: short(pv, 70), hint: `${t.id} · ${t.title}${pv ? `\n${pv}` : ""}`, down: (e: React.PointerEvent) => drag(e, t.id), pb: `f:${t.id}`, conn: (e: React.PointerEvent) => connect(e, t), ...out(t) }; };
  const wagons = iters.map((i) => {
    const l = loadOf(ct, i), c = capOf(ct, i), g = tgtOf(ct, i), over = l > c, here = T.filter((t) => t.iter === i);
    return { key: `w:${i}`, hotOut: s.hot === `wag:${i}` ? "3px dashed #d0021b" : "none", name: iName(i), dates: iDates(i), load: l, cap: lf < 1 ? `${c} · plan ${g}` : c, fill: Math.min(100, (l / (c || 1)) * 100), tgtX: lf < 1 && c ? `${Math.min(100, (g / c) * 100)}%` : "", gauge: over ? "#ef4b4b" : lf < 1 ? (l > g ? "#ffb020" : "#5fb83a") : l / (c || 1) > 0.85 ? "#ffb020" : "#5fb83a", numColor: over ? "#c8372d" : "#14123a", bg: over ? "#fde0dc" : "#fbf9f4",
      capUp: () => set((t) => ({ caps: { ...t.caps, [`${ct}:${i}`]: c + 1 } })), capDown: () => set((t) => ({ caps: { ...t.caps, [`${ct}:${i}`]: Math.max(0, c - 1) } })),
      flags: here.filter(isCard).map(mkCard), crates: here.filter((t) => t.type === "story").map(mkStory),
      depNode: (() => {
        // Dependencies on this team's wagon: what we deliver to another team, and what we wait for from one.
        const fTeam = (d: Ticket) => { let c = d.parent ? by[d.parent] : undefined; if (c?.type === "story" && c.parent) c = by[c.parent]; return c; };
        const D = s.tickets.filter((d) => d.type === "dep" && d.iter === i), owe = D.filter((d) => d.team === ct && !d.svc), need = D.filter((d) => fTeam(d)?.team === ct);
        if (!owe.length && !need.length) return null;
        // Drag to another wagon (when), onto a team in the dock (who) or onto a feature or story (for what); double-click to edit it and its note.
        // Only what this team needs is its to move or edit; what another team asks of it is shown, not changed here.
        const box = (d: Ticket, txt: string, mine: boolean) => <div key={d.id} data-pb={mine ? `d:${d.id}` : undefined} onPointerDown={mine ? (e) => { e.stopPropagation(); drag(e, d.id); } : undefined} onClick={mine ? undefined : (e) => { e.stopPropagation(); set(() => ({ sel: d.id })); }} onDoubleClick={mine ? (e) => editDep(d, e.clientX, e.clientY) : undefined} title={`${d.title}${d.note ? `\n${d.note}` : ""}\n${mine ? "Drag to another iteration, onto a team above or onto a story · double-click to edit" : "Asked by another team: they change it on their board"}`} style={{ background: mine ? "#c8102e" : "#fff", color: mine ? "#fff" : "#c8102e", border: `2px ${mine ? "solid" : "dashed"} #c8102e`, borderRadius: 4, padding: "3px 7px", font: "700 11.5px/1.25 'Instrument Sans',sans-serif", cursor: mine ? "grab" : "pointer", touchAction: "none", userSelect: "none", outline: s.sel === d.id ? "3px solid #ffe14d" : "none", animation: s.flash === d.id ? "glow .7s 3" : "none" }}><div style={{ font: "800 9px ui-monospace,Menlo,monospace", opacity: 0.85, pointerEvents: "none" }}>{txt}</div><div style={{ pointerEvents: "none" }}>{d.title}</div>{d.note ? <div style={{ font: "500 10.5px/1.3 'Instrument Sans',sans-serif", opacity: 0.9, marginTop: 2, pointerEvents: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>📝 {d.note}</div> : null}</div>;
        return <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{owe.map((d) => box(d, `WE DELIVER → ${teamOf(fTeam(d)?.team ?? 0).name.toUpperCase()}`, false))}{need.map((d) => box(d, `WE NEED ← ${d.svc === "ux" ? "UX" : d.svc === "arch" ? "SYS ARCH" : teamOf(d.team).name.toUpperCase()}`, true))}</div>;
      })(),
      hazards: here.filter((t) => t.type === "risk").map((t) => ({ t: t.title, roam: t.roam || "?", bg: t.roam ? "#fff" : "#f8a08a", down: (e: React.PointerEvent) => drag(e, t.id), outline: out(t).outline })) };
  });
  const yt = T.filter((t) => !t.iter && t.type !== "pio" && t.type !== "risk" && t.type !== "dep").map((t) => ({ ...mkCard(t), pts: t.type === "story" ? ` · ${sz(t)}` : "" }));
  const rks = T.filter((t) => t.type === "risk").map((t) => ({ key: t.id, t: t.title, bg: t.roam ? "#f4f1ea" : "#f8a08a", outline: out(t).outline, stop: (e: React.SyntheticEvent) => e.stopPropagation(), down: (e: React.PointerEvent) => drag(e, t.id), where: t.roam ? ROAM.find((o) => o[0] === t.roam)![1] + (t.iter ? ` · ${iName(t.iter)}` : "") : t.iter ? `On ${iName(t.iter)}` : "Drag onto a wagon", roam: ROAM.map(([k, name, c]) => ({ k, name, bg: t.roam === k ? c : "#fff", go: () => upd(t.id, { roam: t.roam === k ? null : k }) })) }));
  const pios = T.filter((t) => t.type === "pio").sort((a, b) => Number(b.commit) - Number(a.commit)).map((t) => ({ t: t.title, bg: t.commit ? "#fff" : "#f4f1ea", border: t.commit ? "solid" : "dashed", tag: t.commit ? "C" : "U", rename: (e: React.ChangeEvent<HTMLInputElement>) => upd(t.id, { title: e.target.value }), flip: () => upd(t.id, { commit: !t.commit }), del: () => set((x) => ({ tickets: x.tickets.filter((y) => y.id !== t.id) })), pips: Array.from({ length: 10 }, (_, k) => ({ bg: k < (t.bv ?? 0) ? (t.commit ? tm.color : "#8a8a99") : "#fff", go: () => upd(t.id, { bv: t.bv === k + 1 ? 0 : k + 1 }) })) }));
  const cBV = T.filter((t) => t.type === "pio" && t.commit).reduce((a, t) => a + (t.bv ?? 0), 0), aBV = T.filter((t) => t.type === "pio").reduce((a, t) => a + (t.bv ?? 0), 0);
  const ck = checks(ct);
  // The work as a tree, the way the tracking view and the epic view read it: the roadmap's epics
  // (virtual) and epic tickets at the top, capabilities and features under them, stories as leaves.
  type Node = { id: string; pid: string; kind: string; title: string; en: boolean; t: Ticket | null; team?: number; feats?: Node[] };
  const AT = s.tickets, mkN = (x: Ticket): Node => ({ id: x.id, pid: x.id, kind: x.type, title: x.title, en: !!x.en, t: x });
  const epicNodes: Node[] = [...epics.map((e) => ({ id: `E:${e}`, pid: e, kind: "epic", title: e, en: false, t: null })), ...AT.filter((x) => x.type === "epic").map(mkN)];
  const kidsN2 = (n: Node): Node[] => n.kind === "epic" ? [...AT.filter((x) => x.type === "capability" && x.parent === n.pid), ...AT.filter((x) => x.type === "feature" && x.parent === n.pid)].map(mkN) : n.kind === "capability" ? AT.filter((x) => x.type === "feature" && x.parent === n.id).map(mkN) : n.kind === "feature" ? AT.filter((x) => x.type === "story" && x.parent === n.id).map(mkN) : [];
  const ptsN = (n: Node): number => n.kind === "team" ? (n.feats ?? []).reduce((a, k) => a + ptsN(k), 0) : n.kind === "story" ? (n.t?.pts ?? 0) : kidsN2(n).reduce((a, k) => a + ptsN(k), 0);
  const leafSt = (n: Node): Node[] => n.kind === "team" ? (n.feats ?? []).flatMap(leafSt) : n.kind === "story" ? [n] : kidsN2(n).flatMap(leafSt);
  const featsN = (n: Node): Node[] => n.kind === "team" ? (n.feats ?? []) : n.kind === "feature" ? [n] : kidsN2(n).flatMap(featsN);
  const selNode: Node | null = selT ? (virt ? (epicNodes.find((e) => e.id === selT.id) ?? null) : mkN(selT)) : null;
  const SHIRTS: [string, string, number][] = [["S", "100K – 200K", 20], ["M", "250K – 400K", 60], ["L", "500K – 800K", 150], ["XL", "1M – 1.5M", 300], ["XXL", "2M+", 1e9]];
  const autoShirt = (p: number) => SHIRTS.find((x) => p <= x[2])![0];
  let chain: any[] = [], down: any[] = [], sel: any = {}, facts: any[] = [], form: any[] = [], etypes: any[] = [], parentOptsW: any[] = [];
  if (selT) {
    const lin = lineage(selT);
    chain = lin.map((n, i) => ({ ...n, key: n.key ? ` · ${n.key}` : "", ring: n.id === selT.id ? "3px solid #ff3d8f" : "none", line: i === lin.length - 1 ? 0 : 0.35, fw: n.id === selT.id ? 800 : 600, cursor: n.id && by[n.id] ? "pointer" : "default", go: () => n.id && by[n.id] && goTicket(by[n.id]!)() }));
    down = s.tickets.filter((t) => t.parent === selT.id).map((t) => ({ t: t.title, color: t.type === "risk" ? "#f8a08a" : col(t), where: t.type === "story" ? `${t.iter ? `It ${t.iter}` : "yard"} · ${sz(t)} pts` : t.type === "risk" ? "risk" : `${kidsN(t.id)} inside`, go: goTicket(t) }));
    const peers = s.tickets.filter((t) => t.team === selT.team && t.type !== "pio"), pi = peers.findIndex((t) => t.id === selT.id), tc = selT.type === "risk" ? "#f8a08a" : col(selT), ink2 = ink(tc);
    sel = {
      key: selT.id, title: selT.title, where: where(selT) + (selT.type === "story" ? ` · ${sz(selT)} pts` : ""), type: (selT.en ? "ENABLER " : "") + selT.type.toUpperCase(), color: tc, fg: ink2,
      enOn: !!selT.en, enBg: selT.en ? "#ffe14d" : "transparent", canEn: selT.type !== "risk" && selT.type !== "pio", canKids: !!CHILD[selT.type], kidType: CHILD[selT.type] ?? "",
      toggleEn: () => upd(selT.id, { en: !selT.en }), openColl: () => set(() => ({ coll: selT.id })), note: selT.note ?? "", pos: `${pi + 1} / ${peers.length}`,
      formTitle: ({ story: "USER STORY · AS A / I WANT / SO THAT", feature: "FEATURE · HYPOTHESIS, OBJECTIVES, EPIC LINK", epic: "EPIC · HYPOTHESIS STATEMENT", capability: "CAPABILITY · BENEFIT HYPOTHESIS", risk: "RISK", pio: "OBJECTIVE", dep: "DEPENDENCY" } as Record<string, string>)[selT.type] + (selT.en ? " · ENABLER" : ""),
      canParent: selT.type !== "epic" && selT.type !== "pio", parentLbl: ({ capability: "EPIC", feature: "EPIC / CAPABILITY", story: "FEATURE", risk: "RELATES TO" } as Record<string, string>)[selT.type] ?? "",
      parentValW: selT.parent ?? "", setParentW: (e: React.ChangeEvent<HTMLSelectElement>) => upd(selT.id, { parent: e.target.value }),
      // Assigning work to a team: a feature (or capability, epic, risk, objective) moves with everything under it.
      teamOpts: [{ id: "0", t: "ART backlog · no team", sel: selT.team === 0 }, ...Array.from({ length: N }, (_, k) => ({ id: String(k + 1), t: teamOf(k + 1).name, sel: k + 1 === selT.team }))],
      teamValW: String(selT.team),
      setTeamW: (e: React.ChangeEvent<HTMLSelectElement>) => moveTeam(selT.id, Number(e.target.value)),
    };
    facts = [{ k: "TEAM", v: teamOf(selT.team).name }, { k: "LOCATION", v: where(selT) }, { k: selT.type === "story" ? "SIZE" : "CHILDREN", v: selT.type === "story" ? `${sz(selT)} pts` : String(down.length) }, { k: selT.type === "risk" ? "ROAM" : "STATUS", v: selT.type === "risk" ? (selT.roam || "Not yet ROAMed") : selT.iter ? "Loaded" : "In the yard" }];
    const fv0 = selT.f ?? {}, us = selT.type === "story" && !selT.en ? splitStory(selT.text ?? "") : null;
    // The story card shows the story as written ("As a …, I can …, so that …") until the team rewrites a line.
    const fv: Record<string, string> = us ? { ...fv0, role: fv0.role ?? us.role, want: fv0.want ?? us.want, why: fv0.why ?? us.why } : fv0;
    form = formDefs(selT).map((d) => ({ label: d.label, ph: d.ph, area: d.area, line: !d.area, rows: d.rows, val: d.k === "note" ? (selT.note ?? "") : (fv[d.k] ?? ""), set: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(selT.id, d.k, e.target.value), chipBg: tc, chipFg: ink2 }));
    etypes = ["Architecture", "Infrastructure", "Exploration", "Compliance"].map((n) => ({ n, bg: fv.etype === n ? tc : "#fff", fg: fv.etype === n ? ink2 : "#14123a", go: () => setF(selT.id, "etype", fv.etype === n ? "" : n) }));
    parentOptsW = parentList(selT).map((o) => ({ ...o, sel: o.id === (selT.parent ?? "") }));
    // The ticket as its SAFe card (design "card"): user story, enabler story, feature or capability with
    // its hypothesis, acceptance criteria and sizes; an epic as the epic dashboard, in the template only.
    sel.card = (() => {
      const ty = selT.type, en = !!selT.en, acRaw = fv.ac ?? "", ac = acRaw.split("\n").map((x) => x.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean);
      const sf = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(selT.id, k, e.target.value);
      const row = (k: string, label: string, ph: string, area = false) => ({ label, ph, area, val: fv[k] ?? "", set: sf(k) });
      const tot = selNode ? ptsN(selNode) : 0, fl = selNode ? featsN(selNode) : [], tnums = [...new Set(fl.map((x) => x.t!.team))].sort((a, b) => a - b), shirt = fv.shirt || autoShirt(tot);
      const epic = ty !== "epic" ? null : { total: tot, nF: fl.length, shirtAuto: !fv.shirt, shirt, name: selT.title,
        head: [row("funnel", "Funnel entry date", "[ The date the epic entered the funnel ]"), row("owner", "Epic owner", "[ Name of the epic owner ]")],
        desc: [row("for", "For", "[ customers ]"), row("who", "who", "[ do something ]"), row("the", "the", "[ solution ]"), row("isa", "Is a", "[ something, the 'how' ]"), row("that", "that", "[ provides this value ]"), row("unlike", "unlike", "[ competitor, current solution or non-existing solution ]"), row("sol", "our solution", "[ does something better, the 'why' ]")],
        tail: [row("bo", "Business outcomes", "[ The measurable benefits the business can anticipate if the epic hypothesis is proven correct ]", true), row("ind", "Leading indicators", "[ The early measures that help predict the business outcome hypothesis ]", true), row("nfr", "Nonfunctional requirements (NFRs)", "[ NFRs associated with the epic ]", true)],
        shirts: SHIRTS.map((x) => ({ t: x[0], cost: x[1], on: shirt === x[0], bg: shirt === x[0] ? "#ffe14d" : "#dde9fb", go: () => setF(selT.id, "shirt", shirt === x[0] && fv.shirt ? "" : x[0]) })), shirtCost: (SHIRTS.find((x) => x[0] === shirt) ?? [])[1],
        arts: tnums.map((n) => { const lo = fl.filter((x) => x.t!.team === n).reduce((a, x) => a + ptsN(x), 0), hi = Math.round(lo * 1.25), vv = +(fv[`v${n}`] ?? 0) || 120, c = +(fv[`c${n}`] ?? 0) || 40, av = Math.round((vv * c) / 100); return { name: `Team ${n}`, color: teamOf(n).color, range: `${lo} – ${hi}`, vel: String(vv), cap: String(c), avail: av, fc: av ? `${Math.ceil(lo / av)} – ${Math.ceil(hi / av)}` : "—", setV: sf(`v${n}`), setC: sf(`c${n}`) }; }) };
      return { isFeat: ty === "feature" || ty === "capability", isEpic: ty === "epic" && !isClass, epic: epic ?? { head: [], desc: [], tail: [], shirts: [], arts: [] }, isStory: ty === "story", isEn: en, isUser: ty === "story" && !en, label: ty === "story" ? (en ? "Enabler story" : "User story") : `Example ${en ? "enabler " : ""}${ty}`, banner: tc, bannerFg: ink2, title: selT.title, rollPts: tot, rollN: selNode ? leafSt(selNode).length : 0, hyp: fv.hyp || fv.desc || "", acRaw, ac: ac.map((x, i) => ({ n: i + 1, x })), roleV: fv.role ?? "", wantV: fv.want ?? "", whyV: (fv.why ?? "").replace(/^I\s+/, ""), whyLab: !fv.why || /^I\s/.test(fv.why) ? "so that I" : "so that",
        sizes: [1, 2, 3, 5, 8, 13].map((vv) => { const on = !selT.est && selT.pts === vv; return { v: vv, on, bg: on ? "#ffe14d" : "#fff", sh: on ? "3px 3px 0 #14123a" : "1px 1px 0 #14123a", go: () => upd(selT.id, { pts: on ? 0 : vv, est: "" }) }; }), setRole: sf("role"), setWant: sf("want"), setWhy: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(selT.id, "why", (!fv.why || /^I\s/.test(fv.why) ? "I " : "") + e.target.value), setHyp: sf(fv.desc && !fv.hyp ? "desc" : "hyp"), setAc: sf("ac"),
        bg: en ? "#e9c4ca" : "#cfe27a", bd: en ? "#7a2e3a" : "#7d8f1a", fold: en ? "#7a2e3a" : "#7d8f1a" };
    })();
  }
  // Tracking (design "top"): the portfolio as a tree with each level's kanban stage, the teams a
  // feature is assigned to (click a team to hand it over) and the stories' spread across iterations.
  const STG: Record<string, string[]> = { team: [], epic: ["Funnel", "Reviewing", "Analyzing", "Portfolio backlog", "Implementing", "Done"], capability: ["Funnel", "Analyzing", "Backlog", "Implementing", "Done"], feature: ["Funnel", "Analyzing", "Ready", "Implementing", "Validating", "Releasing", "Done"], story: ["To do", "Doing", "Review", "Done"] };
  const BRD: Record<string, string> = { team: "", epic: "PORTFOLIO KANBAN", capability: "SOLUTION KANBAN", feature: "ART KANBAN", story: "TEAM BOARD" }, KID: Record<string, string> = { team: "ART KANBAN · FEATURES", epic: "ART KANBAN · FEATURES", capability: "ART KANBAN · FEATURES", feature: "TEAM BOARDS · STORIES" }, LVL: Record<string, string> = { team: "TEAM", epic: "EPIC", capability: "CAPABILITY", feature: "FEATURE", story: "STORY" };
  const tk = (n: Node): Node[] => n.kind === "epic" ? [...new Set(featsN(n).map((x) => x.t!.team))].sort((a, b) => a - b).map((tn) => ({ id: `T:${n.id}:${tn}`, pid: n.id, kind: "team", team: tn, title: tn ? `Team ${tn}` : "ART backlog", en: false, t: null, feats: featsN(n).filter((x) => x.t!.team === tn) })) : n.kind === "team" ? (n.feats ?? []) : kidsN2(n);
  const stageOf = (n: Node): number => { if (n.kind === "team") return 0; const o = s.stg[n.id]; if (o != null) return o; if (n.kind === "story") return n.t!.iter === 1 ? 1 : 0; if (n.kind === "feature") { const st = kidsN2(n), pl = st.filter((x) => x.t!.iter).length; return st.length && pl === st.length ? 3 : pl ? 2 : 1; } return n.kind === "epic" ? 4 : 3; };
  const dflt = (epicNodes.find((e) => featsN(e).length) ?? epicNodes[0] ?? { id: "" }).id, trows: any[] = [];
  const walk = (n: Node, d: number) => {
    const op = s.tkOpen[n.id] ?? n.id === dflt, kids = tk(n), c = n.kind === "team" ? teamOf(n.team ?? 0).color : col({ type: n.kind as TType, en: n.en }), stg = STG[n.kind] ?? [], si = stageOf(n), pts = ptsN(n), lf = leafSt(n), fvn = n.t ? (n.t.f ?? {}) : (s.epm[n.pid] ?? {});
    const ks = n.kind === "story" ? [] : kids.map((k) => ({ i: stageOf(k), m: (STG[k.kind] ?? []).length - 1 })), kd = ks.filter((k) => k.i === k.m).length, kn2 = ks.filter((k) => k.i > 0 && k.i < k.m).length, k0 = ks.length - kd - kn2;
    const teams = n.kind === "team" ? [n.team ?? 0] : [...new Set((n.kind === "story" || n.kind === "feature" ? [n] : featsN(n)).map((x) => x.t!.team))].sort((x, y) => x - y);
    const its = [...new Set(lf.map((x) => x.t!.iter || 0))].sort((x, y) => (x || 99) - (y || 99)).map((i) => ({ t: i ? `Iteration ${i}` : "Freight yard", n: lf.filter((x) => (x.t!.iter || 0) === i).length, bg: i ? "#cfe8ff" : "#eee8da" }));
    trows.push({ id: n.id, lv: LVL[n.kind], isEpic: n.kind === "epic", isStory: n.kind === "story", en: n.en, enOn: n.en ? "inline-block" : "none", title: n.title, pad: d * 26, rx: d * 26 - 13, railOn: d ? "block" : "none", bg: c, fg: ink(c), bd: n.en ? "#7a1f1f" : "#14123a", bs: n.en ? "dashed" : "solid", img: n.en ? HATCH : "none",
      rad: n.kind === "team" ? "99px" : n.kind === "epic" ? "6px" : n.kind === "capability" ? "18px" : n.kind === "feature" ? "4px 16px 16px 4px" : "2px", fs: n.kind === "epic" ? 17 : n.kind === "capability" ? 15.5 : n.kind === "feature" ? 14.5 : 13.5, py: n.kind === "epic" ? 12 : n.kind === "story" ? 7 : 9,
      out: s.sel === n.id ? "3px solid #ff3d8f" : "none", pts, ptsL: n.kind === "story" ? "pts" : "pts · auto", shirt: n.kind === "epic" ? (fvn.shirt || autoShirt(pts)) : "", stage: stg[si] ?? "", stOn: n.kind === "team" ? "none" : "inline-block", hasBoard: n.kind !== "team", isFeat: n.kind === "feature",
      assign: n.kind !== "feature" ? [] : Array.from({ length: N }, (_, i) => i + 1).map((tn) => { const on = n.t!.team === tn, tc2 = teamOf(tn).color; return { t: `Team ${tn}`, bg: on ? tc2 : "#fff", fg: on ? ink(tc2) : "#14123a", go: () => moveTeam(n.id, tn) }; }), chev: kids.length ? (op ? "▾" : "▸") : "", hasKids: kids.length > 0, open: op,
      teams: teams.map((x) => ({ t: n.kind === "feature" ? (x ? `Assigned to Team ${x}` : "In the ART backlog") : n.kind === "team" ? "" : x ? `Team ${x}` : "ART backlog", bg: teamOf(x).color })), teamsOn: n.kind === "team" ? "none" : "flex", where: n.kind === "story" ? (n.t!.iter ? `I${n.t!.iter}` : "Yard") : "",
      go: () => set((x) => ({ sel: n.kind === "team" ? x.sel : n.id, tkOpen: { ...x.tkOpen, [n.id]: !op } })),
      board: BRD[n.kind], stages: stg.map((nm, i) => ({ t: nm, bg: i < si ? "#b8e07a" : i === si ? "#ffe14d" : "#fff", bw: i === si ? "3px" : "2px", fw: i === si ? 800 : 600, mark: i < si ? "✓ " : "", go: () => set((x) => ({ stg: { ...x.stg, [n.id]: i } })) })),
      canBack: si > 0, canAdv: si < stg.length - 1, back: () => set((x) => ({ stg: { ...x.stg, [n.id]: Math.max(0, si - 1) } })), adv: () => set((x) => ({ stg: { ...x.stg, [n.id]: Math.min(stg.length - 1, si + 1) } })),
      kidName: KID[n.kind] ?? "", hasTrackKids: ks.length > 0, kseg: [{ t: "Not started", n: k0, bg: "#fff" }, { t: "In progress", n: kn2, bg: "#ffe14d" }, { t: "Done", n: kd, bg: "#b8e07a" }].filter((x) => x.n), kdone: `${kd} of ${ks.length} done`,
      hasIters: its.length > 0 && n.kind !== "story", iters: its, hasTeamsX: n.kind === "epic" && teams.length > 0, teamLines: teams.map((x) => ({ t: `${x ? `Team ${x}` : "ART backlog"} · ${featsN(n).filter((y) => y.t!.team === x).length} feature${featsN(n).filter((y) => y.t!.team === x).length === 1 ? "" : "s"}`, bg: teamOf(x).color, fg: ink(teamOf(x).color) })), storyCount: lf.length });
    if (op) kids.forEach((k) => walk(k, d + 1));
  };
  epicNodes.forEach((e) => walk(e, 0));
  const allNodes = (n: Node): Node[] => [n, ...kidsN2(n).flatMap(allNodes)];
  const top = { rows: trows, expandAll: () => set(() => ({ tkOpen: Object.fromEntries(epicNodes.flatMap(allNodes).map((n) => [n.id, true])) })), collapseAll: () => set(() => ({ tkOpen: Object.fromEntries(epicNodes.map((e) => [e.id, false])) })) };
  // The colour key: per type, standard and enabler, with counts for the view in front of you.
  const base = cur ? T : s.tickets;
  const legend = (en: boolean) => TYPES.map(([k, n]) => { const kk = k + (en ? "E" : ""), c = s.colors?.[kk] ?? DEFC[kk]!; return { name: n, color: c, fg: ink(c), img: en ? HATCH : "none", n: base.filter((t) => t.type === k && !!t.en === en).length, set: (e: React.ChangeEvent<HTMLInputElement>) => { const val = e.target.value; set((x) => ({ colors: { ...(x.colors ?? {}), [kk]: val } })); }, tag: s.colors?.[kk] ? "custom" : "default" }; });
  // The stack: a card's children dealt out, each with Locate, Open and a parent switch; the footer adds the next level down.
  const cp = s.coll ? by[s.coll] : undefined, kidT = cp ? CHILD[cp.type] : undefined, cpf = cp?.f ?? {}, collSummary = cp ? (cpf.hyp || cpf.sol || cpf.desc || cpf.enwhy || "") : "";
  const collRows = cp ? s.tickets.filter((x) => x.parent === cp.id).map((x, xi) => { const c = x.type === "risk" ? "#f8a08a" : col(x); return { delay: `${xi * 70}ms`, rot: [-2.2, 1.6, -1, 2.4][xi % 4], tag: (x.en ? "⚙ ENABLER " : "") + x.type.toUpperCase(), size: x.type === "story" ? String(sz(x)) : "", hasSize: x.type === "story", moveOpts: parentList(x).map((o) => ({ ...o, sel: o.id === x.parent })), moveVal: x.parent ?? "", move: (e: React.ChangeEvent<HTMLSelectElement>) => upd(x.id, { parent: e.target.value }), color: c, fg: ink(c), img: x.en ? HATCH : "none", t: x.title, meta: `${x.en ? "Enabler " : ""}${x.type}${x.type === "story" ? ` · ${sz(x)} pts` : ""} · ${where(x)}`, locate: () => { set(() => ({ coll: null, full: false, view: String(x.team), sel: x.id })); flashIt(x.id); }, open: () => set(() => ({ coll: null, sel: x.id, full: true, view: String(x.team) })) }; }) : [];
  const addKid = () => { const title = s.collText.trim(); if (!cp || !kidT || !title) return; const id = key(); const t: Ticket = { id, type: kidT, title, parent: cp.id, team: cp.team, iter: null, pts: 0, ...(s.collEn ? { en: true } : {}) }; set((x) => ({ tickets: [...x.tickets, t], kn: x.kn + 1, collText: "" })); flashIt(id); };
  const stepT = (d: number) => { if (!selT) return; const peers = s.tickets.filter((x) => x.team === selT.team && x.type !== "pio"), i = peers.findIndex((x) => x.id === selT.id), n = peers[(i + d + peers.length) % peers.length]; if (n) set(() => ({ sel: n.id })); };
  // ---- PI objectives: team flipchart sheets, the ART roll-up and predictability (design "PI objectives") ----
  const isObjs = s.view === "objs" && !isClass, AO = s.artObjs, allP = s.tickets.filter((t) => t.type === "pio"), aoIds = new Set(AO.map((a) => a.id));
  const setArt = (id: string, p: Partial<ArtObj>) => set((x) => ({ artObjs: x.artObjs.map((a) => (a.id === id ? { ...a, ...p } : a)) }));
  const moveArt = (i: number, d: number) => set((x) => { const a = [...x.artObjs], j = i + d; if (j < 0 || j >= a.length) return {}; const tmp = a[i]!; a[i] = a[j]!; a[j] = tmp; return { artObjs: a }; });
  const hasA = (p: Ticket) => p.abv !== null && p.abv !== undefined;
  const abvOf = (p: Ticket) => (hasA(p) ? Number(p.abv) : 0);
  const artList = AO.map((a, i) => {
    const kids = allP.filter((p) => p.art === a.id).sort((x, y) => x.team - y.team), bv = kids.filter((p) => p.commit).reduce((z, p) => z + (p.bv ?? 0), 0), ubv = kids.filter((p) => !p.commit).reduce((z, p) => z + (p.bv ?? 0), 0), any = kids.some(hasA);
    return { num: i + 1, t: a.title, tag: a.commit ? "COMMITTED" : "UNCOMMITTED", tagBg: a.commit ? "#5ff0e0" : "#fff", bg: a.commit ? "#fff" : "#f4f1ea", border: a.commit ? "solid" : "dashed", bv: a.commit ? bv : "—", ubvL: a.commit ? (ubv ? `+${ubv} unc.` : "") : `unc. ${bv + ubv}`, none: !kids.length, abvBg: any ? "#7fe08a" : "#c8f5c833", abv: any ? kids.reduce((z, p) => z + abvOf(p), 0) : "—", rowBg: a.commit ? "transparent" : "#f4f1ea",
      kids: kids.map((p) => ({ t: p.title, team: `T${p.team}${p.commit ? "" : " · U"}`, kb: p.commit ? "solid" : "dashed", kbg: p.commit ? "#fff" : "#f4f1ea", color: teamOf(p.team).color, bv: p.bv ?? 0, unlink: () => upd(p.id, { art: "" }) })),
      rename: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setArt(a.id, { title: e.target.value }), flip: () => setArt(a.id, { commit: !a.commit }), up: () => moveArt(i, -1), down: () => moveArt(i, 1),
      del: () => set((x) => ({ artObjs: x.artObjs.filter((y) => y.id !== a.id), tickets: x.tickets.map((t) => (t.art === a.id ? { ...t, art: "" } : t)) })) };
  });
  const linkedP = allP.filter((p) => aoIds.has(p.art ?? "")), commitIds = new Set(AO.filter((a) => a.commit).map((a) => a.id));
  const inPlan = (p: Ticket) => !!p.commit && commitIds.has(p.art ?? ""), artCBV = linkedP.filter(inPlan).reduce((z, p) => z + (p.bv ?? 0), 0), artUBV = linkedP.filter((p) => !inPlan(p)).reduce((z, p) => z + (p.bv ?? 0), 0);
  const addArt = () => { const title = s.artText.trim(); if (!title) return; set((x) => ({ artObjs: [...x.artObjs, { id: `AO-${x.kn + 1}`, title, commit: true }], kn: x.kn + 1, artText: "" })); };
  const synth = () => set((x) => { const ao = [...x.artObjs], ids = new Set(ao.map((a) => a.id)), nm = (vv: unknown) => String(vv ?? "").trim().toLowerCase(); let kn = x.kn;
    const tickets = x.tickets.map((t) => { if (t.type !== "pio" || ids.has(t.art ?? "")) return t; let a = ao.find((y) => nm(y.title) === nm(t.title)); if (!a) { a = { id: `AO-${++kn}`, title: t.title, commit: !!t.commit }; ao.push(a); } return { ...t, art: a.id }; });
    return { artObjs: ao, tickets, kn }; });
  const addTO = (n: number) => { const title = (s.tObjText[n] ?? "").trim(); if (!title) return; set((x) => ({ tickets: [...x.tickets, { id: `TY-${x.kn + 1}`, type: "pio" as TType, title, team: n, bv: 0, commit: true, pts: 0, iter: null }], kn: x.kn + 1, tObjText: { ...x.tObjText, [n]: "" } })); };
  const num10 = (vv: string): number | null => { const x = parseInt(vv, 10); return isNaN(x) ? null : Math.max(0, Math.min(10, x)); };
  const predOf = (plan: number, act: number, any: boolean) => { const pr = plan ? Math.round((act / plan) * 100) : 0; return { stamp: any ? `${pr}%` : `BV ${plan}`, stampL: any ? "PREDICTABILITY" : "PLANNED", stampC: !any ? "#4a5fe8" : pr >= 80 && pr <= 100 ? "#2f7d1f" : pr > 100 ? "#c99a10" : "#c8372d" }; };
  // The 🔗 on a PI objective: how many features and stories deliver it, and a popover with the breakdown
  // (points, iterations, risks) where they are linked and unlinked.
  const pill = { border: "1.5px solid #14123a", borderRadius: 99, padding: "1px 8px", font: "800 10.5px ui-monospace,Menlo,monospace", cursor: "pointer" } as const;
  const lkNode = (p: Ticket) => {
    const L = lkOf(p), on = s.lkOpen === p.id, st = lkStories(p), pts = st.reduce((a, t) => a + t.pts, 0), its = [...new Set(st.map((t) => t.iter).filter((x): x is number => !!x))].sort((a, b) => a - b);
    const ids = new Set([...L.map((t) => t.id), ...st.map((t) => t.id)]), rk = s.tickets.filter((t) => t.type === "risk" && t.parent && ids.has(t.parent));
    const cand = s.tickets.filter((t) => (t.type === "feature" || t.type === "story") && t.team === p.team && !(p.links ?? []).includes(t.id));
    const setL = (links: string[]) => upd(p.id, { links });
    return (
      <span style={{ position: "relative", display: "inline-flex" }}>
        <button onClick={() => set((x) => ({ lkOpen: x.lkOpen === p.id ? null : p.id, lkAdd: "" }))} title="The features and stories that deliver this objective" style={{ ...pill, background: L.length ? "#14123a" : "#fff", color: L.length ? "#fff" : "#14123a" }}>🔗 {L.length}</button>
        {on ? (
          <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", left: 0, top: 26, zIndex: 40, width: 320, background: "#fff", border: "2px solid #14123a", borderRadius: 14, boxShadow: "5px 5px 0 #14123a", padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8, font: "500 13px 'Instrument Sans',sans-serif", color: "#14123a" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><b style={{ font: "700 11px ui-monospace,Menlo,monospace", letterSpacing: ".1em", color: "#5b5b6e" }}>DELIVERED BY</b><button onClick={() => set(() => ({ lkOpen: null }))} style={{ border: 0, background: "none", cursor: "pointer" }}>✕</button></div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {([[L.filter((t) => t.type === "feature").length, L.filter((t) => t.type === "feature").length === 1 ? "feature" : "features"], [st.length, st.length === 1 ? "story" : "stories"], [pts, "pts"], [rk.length, rk.length === 1 ? "risk" : "risks"]] as [number, string][]).map(([n, l]) => (
                <span key={l} style={{ background: l.startsWith("risk") && n ? "#ff9fc6" : "#f4f1ea", borderRadius: 99, padding: "2px 9px", font: "700 12px 'Instrument Sans',sans-serif" }}><b style={{ font: "800 14px 'Familjen Grotesk',sans-serif" }}>{n}</b> {l}</span>
              ))}
              <span style={{ background: "#eef2f7", borderRadius: 99, padding: "2px 9px", font: "700 12px 'Instrument Sans',sans-serif" }}>{its.length ? its.map((i) => iName(i)).join(", ") : "No iteration yet"}</span>
            </div>
            {L.length ? L.map((t) => (
              <div key={t.id} style={{ display: "flex", gap: 6, alignItems: "center", borderTop: "1px dashed #14123a22", paddingTop: 6 }}>
                <i style={{ width: 10, height: 10, borderRadius: 3, background: col(t), border: "1.5px solid #14123a", flex: "none" }} />
                <span style={{ font: "700 10.5px ui-monospace,Menlo,monospace", color: "#5b5b6e" }}>{t.id}</span>
                <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 600 }} title={t.title}>{t.title}</span>
                <span style={{ font: "700 10.5px ui-monospace,Menlo,monospace" }}>{t.type === "story" ? `${sz(t)} pt · ${t.iter ? iName(t.iter) : "yard"}` : `${s.tickets.filter((x) => x.parent === t.id).reduce((a, x) => a + x.pts, 0)} pt`}</span>
                <button onClick={() => setL((p.links ?? []).filter((x) => x !== t.id))} title="Unlink" style={{ border: 0, background: "none", cursor: "pointer", opacity: 0.5 }}>✕</button>
              </div>
            )) : <span style={{ color: "#5b5b6e" }}>Nothing linked yet. Link the features and stories that deliver this objective.</span>}
            <div style={{ display: "flex", gap: 6 }}>
              <select value={s.lkAdd} onChange={(e) => set(() => ({ lkAdd: e.target.value }))} style={{ flex: 1, minWidth: 0, border: "1.5px solid #14123a", borderRadius: 99, padding: "4px 8px", font: "600 12px 'Instrument Sans',sans-serif" }}>
                <option value="">Link a feature or story…</option>
                {cand.map((t) => <option key={t.id} value={t.id}>{t.type === "feature" ? "Feature" : "Story"} · {t.id} · {t.title}</option>)}
              </select>
              <button disabled={!s.lkAdd} onClick={() => { if (s.lkAdd) { setL([...(p.links ?? []), s.lkAdd]); set(() => ({ lkAdd: "" })); } }} style={{ ...pill, background: "#ffe14d", padding: "4px 12px" }}>Link</button>
            </div>
          </div>
        ) : null}
      </span>
    );
  };
  const sheetOf = (n: number, wl0: boolean) => {
    const wl = wl0 && !isClass, tmn = teamOf(n), P = allP.filter((p) => p.team === n), C = P.filter((p) => p.commit), U = P.filter((p) => !p.commit), lk = P.filter((p) => aoIds.has(p.art ?? "")).length;
    const row = (p: Ticket, i: number, sec: boolean) => { const on = aoIds.has(p.art ?? ""), ai = AO.findIndex((a) => a.id === p.art);
      return { num: sec ? `${i + 1}.` : "◦", t: p.title, bv: p.bv || "", abv: hasA(p) ? p.abv : "", abvBg: hasA(p) ? "#7fe08a" : "#c8f5c833", wl, nl: !wl && !isClass, off: !on, artTag: on ? `↑ ART ${ai + 1}` : "NOT ROLLED UP", tagBg: on ? tmn.color : "#c8372d", selBg: on ? "#fff" : "#ffe0dc",
        rename: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => upd(p.id, { title: e.target.value }), setBv: (e: React.ChangeEvent<HTMLInputElement>) => upd(p.id, { bv: num10(e.target.value) ?? 0 }), setAbv: (e: React.ChangeEvent<HTMLInputElement>) => upd(p.id, { abv: num10(e.target.value) }),
        flip: () => upd(p.id, { commit: !p.commit }), flipT: p.commit ? "Move to uncommitted" : "Move to committed", flipI: p.commit ? "↓ uncommit" : "↑ commit", del: () => set((x) => ({ tickets: x.tickets.filter((y) => y.id !== p.id) })), links: lkNode(p),
        opts: [{ id: "", t: "Not rolled up", sel: !on }, ...AO.map((a, j) => ({ id: a.id, t: `↑ ART ${j + 1} · ${a.title}`, sel: p.art === a.id }))], linkVal: on ? p.art : "", link: (e: React.ChangeEvent<HTMLSelectElement>) => upd(p.id, { art: e.target.value }),
        promote: () => set((x) => { const id = `AO-${x.kn + 1}`; return { artObjs: [...x.artObjs, { id, title: p.title, commit: !!p.commit }], kn: x.kn + 1, tickets: x.tickets.map((t) => (t.id === p.id ? { ...t, art: id } : t)) }; }) }; };
    const pBV = C.reduce((z, p) => z + (p.bv ?? 0), 0), uBV = U.reduce((z, p) => z + (p.bv ?? 0), 0), any = P.some(hasA), aBV = P.reduce((z, p) => z + abvOf(p), 0);
    return { range: dSpan(dAdd(s.cal.start, 0), iEnd(s.cal, s.cal.n)), name: tmn.name, color: tmn.color, rot: [-0.8, 0.6, -0.4, 0.9][(n - 1) % 4], committed: C.map((p, i) => row(p, i, true)), uncommitted: U.map((p, i) => row(p, i, false)), hasU: U.length > 0, empty: !P.length,
      pBV, uBV, aBV: any ? aBV : "—", abvFoot: any ? "#7fe08a" : "#c8f5c833", ...predOf(pBV, aBV, any), statA: `Uncommitted BV ${uBV} · excluded from plan, counts toward actual`, statB: wl ? `${lk} of ${P.length} rolled up to the ART` : isClass ? "Business owners set BV 1–10 for each objective" : "ABV is scored with business owners at the System Demo",
      newText: s.tObjText[n] ?? "", setNew: (e: React.ChangeEvent<HTMLInputElement>) => { const vv = e.target.value; set((x) => ({ tObjText: { ...x.tObjText, [n]: vv } })); }, add: () => addTO(n), kd: (e: React.KeyboardEvent) => { if (e.key === "Enter") addTO(n); } };
  };
  const objSheets = Array.from({ length: N }, (_, k) => sheetOf(k + 1, true)), teamSheets = N && cur ? [sheetOf(ct, false)] : [];
  const isPred = s.view === "pred" && !isClass, hist = s.piHist;
  const liveRow: PiHist = { name: `PI ${hist.length + 1}`, teams: {}, art: null }; let lp = 0, la = 0;
  for (let n = 1; n <= N; n++) { const P = allP.filter((p) => p.team === n); if (!P.some(hasA)) continue; const pl = P.filter((p) => p.commit).reduce((z, p) => z + (p.bv ?? 0), 0), ac = P.reduce((z, p) => z + abvOf(p), 0); if (!pl) continue; liveRow.teams[n] = Math.round((ac / pl) * 100); lp += pl; la += ac; }
  if (lp) liveRow.art = Math.round((la / lp) * 100);
  const lastH = hist[hist.length - 1], hasLive = Object.keys(liveRow.teams).length > 0 && !(lastH && JSON.stringify(lastH.teams ?? {}) === JSON.stringify(liveRow.teams) && lastH.art === liveRow.art);
  const artOf = (h: PiHist): number | null => { if (h.art !== null && h.art !== undefined) return +h.art; const vals = Object.values(h.teams ?? {}).filter((x): x is number => x !== null && x !== undefined); return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null; };
  const PTS = [...hist.map((h) => ({ name: h.name, teams: h.teams ?? {}, art: artOf(h), liveRow: false })), ...(hasLive ? [{ ...liveRow, liveRow: true }] : [])];
  const tMax = Math.max(N, ...hist.flatMap((h) => Object.keys(h.teams ?? {}).map(Number)), 0);
  const X0 = 70, X1 = 680, Y0 = 20, Y1 = 370, yv = (vv: number) => Y1 - (Math.max(0, Math.min(130, vv)) / 120) * (Y1 - Y0);
  const xi = (i: number) => (PTS.length > 1 ? X0 + 30 + (i * (X1 - X0 - 60)) / (PTS.length - 1) : (X0 + X1) / 2);
  const inBand = (vv: number) => vv >= 80 && vv <= 100, vc = (vv: number | null | undefined) => (vv === null || vv === undefined ? "#fff" : inBand(+vv) ? "#d6f0b8" : "#ffd6cf");
  const pathOf = (vals: (number | null)[]) => { let d = "", pen = false; vals.forEach((vv, i) => { if (vv === null || vv === undefined) { pen = false; return; } d += `${pen ? " L " : " M "}${xi(i).toFixed(1)} ${yv(+vv).toFixed(1)}`; pen = true; }); return d.trim() || "M 0 0"; };
  const predLines: any[] = [], predDots: any[] = [], predLegend: any[] = [];
  for (let n = 1; n <= tMax; n++) { const c = teamOf(n).color, vals = PTS.map((pt) => pt.teams[n] ?? null); if (!vals.some((vv) => vv !== null)) continue; predLines.push({ color: c, d: pathOf(vals) });
    vals.forEach((vv, i) => { if (vv !== null) predDots.push({ x: xi(i), y: yv(+vv), r: 5, color: c, fill: "#fff", tip: `Team ${n} · ${PTS[i]!.name} · ${vv}%` }); });
    const nv = vals.filter((vv): vv is number => vv !== null), spread = Math.max(...nv) - Math.min(...nv), ins = nv.filter(inBand).length;
    predLegend.push({ name: `Team ${n}`, color: c, verdict: nv.length < 2 ? (inBand(nv[0]!) ? "in the target band" : "outside the target band") : ins === nv.length ? "Controlled development" : spread > 35 || ins / nv.length < 0.5 ? "Out-of-control development" : "Stabilizing", meta: `${nv.length} PI${nv.length > 1 ? "s" : ""} · ${ins} in band · range ${Math.min(...nv)}–${Math.max(...nv)}%` }); }
  const artVals = PTS.map((pt) => pt.art), artD = pathOf(artVals);
  artVals.forEach((vv, i) => { if (vv !== null) predDots.push({ x: xi(i), y: yv(vv), r: 7, color: "#a67c1a", fill: "#d4a843", tip: `ART · ${PTS[i]!.name} · ${vv}%` }); });
  let li = -1; artVals.forEach((vv, i) => { if (vv !== null) li = i; });
  const artArrow = li >= 0 ? (() => { const x = Math.min(xi(li) + 14, X1 + 10), y = yv(artVals[li]!); return `${x},${y - 13} ${x + 22},${y} ${x},${y + 13}`; })() : "0,0 0,0 0,0";
  const av = artVals.filter((vv): vv is number => vv !== null), aIns = av.filter(inBand).length, nowV = li >= 0 ? artVals[li]! : null;
  const setHist = (f: (a: PiHist[]) => PiHist[]) => set((x) => ({ piHist: f([...x.piHist]) }));
  const histHead = Array.from({ length: tMax }, (_, k) => ({ name: `Team ${k + 1}`, color: teamOf(k + 1).color }));
  const numOrNull = (vv: string): number | null => { const x = parseInt(vv, 10); return isNaN(x) ? null : Math.max(0, Math.min(200, x)); };
  const histRows = hist.map((h, hi) => ({ name: h.name, rename: (e: React.ChangeEvent<HTMLInputElement>) => { const vv = e.target.value; setHist((a) => { a[hi] = { ...a[hi]!, name: vv }; return a; }); },
    cells: histHead.map((_, k) => { const tv = (h.teams ?? {})[k + 1]; return { v: tv ?? "", bg: vc(tv), set: (e: React.ChangeEvent<HTMLInputElement>) => { const vv = numOrNull(e.target.value); setHist((a) => { a[hi] = { ...a[hi]!, teams: { ...(a[hi]!.teams ?? {}), [k + 1]: vv } }; return a; }); } }; }),
    art: h.art ?? "", artBg: vc(artOf(h)), setArt: (e: React.ChangeEvent<HTMLInputElement>) => { const vv = numOrNull(e.target.value); setHist((a) => { a[hi] = { ...a[hi]!, art: vv }; return a; }); }, del: () => setHist((a) => a.filter((_, j) => j !== hi)) }));
  const EXA = [[60, 32, 88, 65], [68, 95, 72, 106], [74, 83, 91, 87], [55, 71, 79, 94], [80, 62, 85, 92], [66, 90, 77, 98], [72, 58, 84, 89], [61, 78, 93, 86]], EXART = [65, 62, 80, 86];
  const predVals = {
    isPred, goPred: () => set(() => ({ view: "pred", sel: null })), predBg: isPred ? "#14123a" : "#fff", predFg: isPred ? "#fff" : "#14123a",
    bandY: yv(100), bandH: yv(80) - yv(100), bandLy: yv(100) + 15,
    yTicks: [0, 20, 40, 60, 80, 100, 120].map((vv) => ({ y: yv(vv), ty: yv(vv) + 5, l: vv })),
    xTicks: PTS.map((pt, i) => ({ x: xi(i), l: pt.name, sub: pt.liveRow ? "LIVE" : "" })),
    predLines, predDots, predLegend, artD, artArrow, predEmpty: !PTS.length,
    artVerdict: !av.length ? "no PIs scored yet" : av.length < 2 ? (inBand(av[0]!) ? "in the target band" : "outside the target band") : aIns === av.length ? "Predictable · in control" : `Converging${inBand(av[av.length - 1]!) ? ", now in band" : ""}`,
    artMeta: av.length ? `${av.length} PI${av.length > 1 ? "s" : ""} · ${aIns} in band` : "Σ actual BV ÷ Σ planned BV",
    predNow: nowV === null ? "—" : `${nowV}%`, predNowL: nowV === null ? "ART PREDICTABILITY" : `ART · ${PTS[li]!.name}`, predNowC: nowV === null ? "#8a8a99" : inBand(nowV) ? "#2f7d1f" : nowV > 100 ? "#c99a10" : "#c8372d",
    histHead, histRows, hasLive, liveName: liveRow.name, liveCells: histHead.map((_, k) => { const vv = liveRow.teams[k + 1]; return { v: vv ?? "—", bg: vc(vv) }; }), liveArt: liveRow.art ?? "—", liveArtBg: vc(liveRow.art),
    recBg: hasLive ? "#14123a" : "#8a8a99",
    recordPI: () => { if (!hasLive) return; setHist((a) => [...a, { name: liveRow.name, teams: { ...liveRow.teams }, art: liveRow.art }]); },
    loadExample: () => set(() => ({ piHist: EXART.map((ar, i) => ({ name: `PI ${i + 1}`, teams: Object.fromEntries(Array.from({ length: Math.max(N, 2) }, (_, k) => [k + 1, EXA[k % 8]![i]!])), art: N <= 2 ? ar : null })) })),
    addPIRow: () => setHist((a) => [...a, { name: `PI ${a.length + 1}`, teams: {}, art: null }]), clearHist: () => set(() => ({ piHist: [] })),
  };
  const artAny = linkedP.some(hasA), artABV = linkedP.reduce((z, p) => z + abvOf(p), 0), artPred = predOf(artCBV, artABV, artAny);
  // Features by team (template): who builds what, and how far its stories are planned.
  const featRows = s.tickets.filter((t) => t.type === "feature").sort((a, b) => a.team - b.team || a.id.localeCompare(b.id)).map((t) => {
    const st = s.tickets.filter((x) => x.parent === t.id && x.type === "story"), planned = st.filter((x) => x.iter).length, tmc = teamOf(t.team).color, ep = t.parent ? (by[t.parent]?.title ?? t.parent) : "";
    return { key: t.id, t: t.title, en: t.en ? "⚙ " : "", epic: ep, team: teamOf(t.team).name, color: tmc, fg: ink(tmc), stories: st.length, planned, pct: st.length ? Math.round((planned / st.length) * 100) : 0, pts: st.reduce((a, x) => a + x.pts, 0), iters: [...new Set(st.filter((x) => x.iter).map((x) => x.iter))].sort((a, b) => a! - b!).map((i) => `I${i}`).join(" ") || "—", go: () => { if (t.team) set(() => ({ view: String(t.team), sel: t.id })); else set(() => ({ sel: t.id, full: true })); } };
  });
  const g = s.ghost, pk = selT?.type === "story" ? selT : null;
  const mkPk = (val: string | number, k: number, mid: number) => { const on = !!pk && (pk.est === val || (!pk.est && pk.pts === val)); return { v: val, rot: (k - mid) * 6, dy: Math.abs(k - mid) * Math.abs(k - mid) * 1.6 - (on ? 12 : 0), bg: on ? "#ffe14d" : "#fff", go: () => pk && upd(pk.id, typeof val === "number" ? { pts: val, est: "" } : { pts: 0, est: val }) }; };
  // ---- The ART planning board (design "program board"): every feature placed where its last story
  // lands, dependencies and risks strung to the feature they hold up, milestones, and an epic lens.
  const SVC: [("ux" | "arch"), string][] = [["ux", "Needs UX help"], ["arch", "Needs Sys Arch help"]];
  const EPC = ["#4a5fe8", "#ff3d8f", "#1fb89a", "#ff8a3d", "#8a5cf5", "#c99a10", "#2aa4d8", "#ef4b4b"];
  const epicAll = [...new Set([...epics, ...s.tickets.filter((t) => t.type === "epic").map((t) => t.title)])], epCol = (e: string) => { const i = epicAll.indexOf(e); return i < 0 ? "#8a8a99" : EPC[i % 8]!; };
  const epicOfF = (f: Ticket): string => { let pp = f.parent; for (let gg = 0; gg < 5 && pp; gg++) { const t = by[pp]; if (!t) return pp; if (t.type === "epic") return t.title; pp = t.parent; } return ""; };
  const featOfT = (id: string | undefined): Ticket | null => { const t = id ? by[id] : undefined; return !t ? null : t.type === "feature" ? t : t.type === "story" ? (t.parent && by[t.parent]?.type === "feature" ? by[t.parent]! : null) : null; };
  const pfE = s.pfEpic, DEPS = s.tickets.filter((t) => t.type === "dep" || t.type === "risk"), FEAT = s.tickets.filter((t) => t.type === "feature");
  const fSlot: Record<string, number | null> = {}, fCard: Record<string, any> = {}; let pbAtRisk = 0;
  FEAT.forEach((f) => {
    const st = s.tickets.filter((x) => x.type === "story" && x.parent === f.id), pl = st.filter((x) => x.iter), un = st.length - pl.length, last = pl.reduce((mm, x) => Math.max(mm, x.iter ?? 0), 0);
    const slot = st.length ? (last || f.iter || null) : (f.iter || null), fd = DEPS.filter((d) => { const ff = featOfT(d.parent); return !!ff && ff.id === f.id; });
    const late = fd.filter((d) => d.type === "dep" && (!d.iter || (slot && d.iter > slot))).length, ep = epicOfF(f); fSlot[f.id] = slot; if (un || late || !slot) pbAtRisk++;
    const fp = st.reduce((a, x) => a + x.pts, 0), nLk = pioOf(f.id).length + st.reduce((a, x) => a + pioOf(x.id).length, 0);
    fCard[f.id] = { id: f.id, pb: `f:${f.id}`, key: f.id, pts: `${fp} pt`, hasLk: nLk > 0, lk: `🔗 ${nLk}`, lkT: [...new Set([...pioOf(f.id), ...st.flatMap((x) => pioOf(x.id))].map((p) => p.title))].join("\n"), nStr: fd.length, strT: `${fd.length} string${fd.length === 1 ? "" : "s"}`, t: `${f.en ? "⚙ " : ""}${f.title}`, epic: ep || "No epic", ec: ep ? epCol(ep) : "#8a8a99", when: slot ? `Done ${dFmt(iEnd(cal, slot))}` : "Next PI", meta: st.length ? `${pl.length}/${st.length} stories on wagons` : "No stories yet",
      warn: un ? `⚠ ${un} stor${un > 1 ? "ies" : "y"} unplanned` : late ? `⚠ ${late} dependenc${late > 1 ? "ies land" : "y lands"} late` : "", hasWarn: !!(un || late), op: pfE && ep !== pfE ? 0.2 : 1, bd: un || late ? "#c8372d" : "#14123a", out: s.hot === `f:${f.id}` ? (s.wire?.ok ? "3px dashed #d0021b" : "3px dashed #8a8a99") : s.sel === f.id ? "3px solid #ff3d8f" : "none", anim: s.flash === f.id ? "glow .7s 3" : "none", conn: (e: React.PointerEvent) => connect(e, f),
      go: () => set(() => ({ sel: f.id })), open: (e: React.SyntheticEvent) => { e.stopPropagation(); set(() => ({ view: String(f.team), sel: f.id })); flashIt(f.id); }, addDep: (e: React.SyntheticEvent) => { e.stopPropagation(); set(() => ({ depFor: f.id, depText: "", depFrom: "", depIter: String(slot || 1) })); } };
  });
  const pbLinks: { from: string; to: string; color: string }[] = [];
  const depCard = (d: Ticket) => { const ff = featOfT(d.parent), isDep = d.type === "dep", ep = ff ? epicOfF(ff) : ""; if (ff && (s.strAll || s.sel === d.id || s.sel === ff.id)) pbLinks.push({ from: `d:${d.id}`, to: `f:${ff.id}`, color: isDep ? "#d0021b" : "#e0559a" });
    return { id: d.id, pb: `d:${d.id}`, t: d.title, tag: isDep ? "DEPENDENCY" : "RISK", roam: d.roam || (isDep ? "" : "?"), hasRoam: !isDep, bg: isDep ? "#c8102e" : "#ff9fc6", fg: isDep ? "#fff" : "#14123a", to: ff ? `→ ${ff.title} · T${ff.team}` : "Not linked to a feature", op: pfE && ep !== pfE ? 0.2 : 1, out: s.sel === d.id ? "3px solid #ffe14d" : "none", down: (e: React.PointerEvent) => drag(e, d.id), anim: s.flash === d.id ? "glow .7s 3" : "none",
    hasNt: !!d.note, nt: `📝 ${d.note ?? ""}`, startRen: (e: React.MouseEvent) => (isDep ? editDep(d, e.clientX, e.clientY) : set(() => ({ sel: d.id }))) }; };
  const depIterOf = (d: Ticket): number | null => d.iter || (d.type === "risk" && featOfT(d.parent) ? fSlot[featOfT(d.parent)!.id] ?? null : null) || null;
  const rowHas = (rowKey: number | "ux" | "arch", t: Ticket) => (typeof rowKey === "number" ? t.team === rowKey && !t.svc : t.svc === rowKey);
  const mkCells = (rowKey: number | "ux" | "arch") => [...iters.map((i) => ({ key: `w:${i}`, ip: i === cal.n, feats: FEAT.filter((f) => rowHas(rowKey, f) && fSlot[f.id] === i).map((f) => fCard[f.id]), deps: DEPS.filter((d) => rowHas(rowKey, d) && depIterOf(d) === i).map(depCard) })),
    { key: "yard", ip: false, feats: FEAT.filter((f) => rowHas(rowKey, f) && !fSlot[f.id]).map((f) => fCard[f.id]), deps: DEPS.filter((d) => rowHas(rowKey, d) && !depIterOf(d)).map(depCard) }].map((c) => {
      // Each team's load against its capacity in that iteration, as on the PI planning board.
      const i = c.key.startsWith("w:") ? +c.key.slice(2) : 0, l = typeof rowKey === "number" && i ? loadOf(rowKey, i) : 0, cp = typeof rowKey === "number" && i ? capOf(rowKey, i) : 0;
      const hot = s.hot === `${rowKey}|${c.key}`;
      return { ...c, row: String(rowKey), hotOut: hot ? (s.wire?.ok ? "3px dashed #d0021b" : "3px dashed #8a8a99") : "none", bg: hot && s.wire?.ok ? "#ffe9ec" : c.key === "yard" ? "#f4f1ea" : c.ip ? "#fff9dc" : "#fff", hasLoad: cp > 0, loadT: `${l}/${cp}`, loadW: `${Math.min(100, cp ? (l / cp) * 100 : 0)}%`, loadC: l > cp ? "#c8372d" : (lf < 1 ? l > Math.round(cp * lf) : l >= cp * 0.8) ? "#d98a1c" : "#2e8b57", loadFg: l > cp ? "#c8372d" : "#5b5b6e" };
    });
  const pbRows: any[] = [];
  const strOf = (rowKey: number | "ux" | "arch") => DEPS.filter((d) => { const ff = featOfT(d.parent); return !!ff && (rowHas(rowKey, d) || rowHas(rowKey, ff)); }).length;
  for (let n = 1; n <= N; n++) { const tmn = teamOf(n), l = iters.reduce((a, i) => a + loadOf(n, i), 0), c = iters.reduce((a, i) => a + capOf(n, i), 0); pbRows.push({ name: tmn.name, color: tmn.color, sub: `${l} / ${c} pts loaded`, subC: l > c ? "#c8372d" : "#5b5b6e", sep: "none", lbg: "#fff", cells: mkCells(n), go: () => set(() => ({ view: String(n), sel: null })), hasUtil: c > 0, utilW: `${Math.min(100, c ? (l / c) * 100 : 0)}%`, utilC: l > c ? "#c8372d" : l >= c * 0.8 ? "#d98a1c" : "#2e8b57", utilT: c ? `${Math.round((l / c) * 100)}% of capacity` : "", strings: strOf(n) }); }
  SVC.forEach(([k, nm], j) => pbRows.push({ name: nm, color: "#8a8a99", sub: "Shared services", subC: "#5b5b6e", sep: j ? "none" : "4px solid #14123a", lbg: "#f4f1ea", cells: mkCells(k), go: () => undefined, hasUtil: false, utilW: "0%", utilC: "#8a8a99", utilT: "", strings: strOf(k) }));
  // The strings that touch a row: how much of the train's coordination lands on that team.
  const strMax = Math.max(1, ...pbRows.map((r) => r.strings));
  pbRows.forEach((r) => { r.strW = `${(r.strings / strMax) * 100}%`; r.strO = 0.3 + (r.strings / strMax) * 0.6; r.strT = `${r.strings} string${r.strings === 1 ? "" : "s"}`; r.hasStr = r.strings > 0; });
  pbLinksRef.current = pbLinks;
  const miles: Milestone[] = s.miles ?? (s.scn === "geek" ? [{ id: "M1", t: "Investor demo", iter: 3 }] : s.scn === "av" ? [{ id: "M1", t: "Test track day", iter: 3 }] : []);
  const setMiles = (f: (a: Milestone[]) => Milestone[]) => set((x) => ({ miles: f([...(x.miles ?? miles)]) }));
  const addMs = (i: number) => { const t = s.msText.trim(); if (!t) { set(() => ({ msEdit: null })); return; } set((x) => ({ miles: [...(x.miles ?? miles), { id: `M${x.kn + 1}`, t, iter: i }], kn: x.kn + 1, msEdit: null, msText: "" })); };
  const pbMs = [...iters, 0].map((i) => ({ bg: i === 0 ? "#f4f1ea" : i === cal.n ? "#fff9dc" : "#fff", items: miles.filter((mm) => (mm.iter || 0) === i).map((mm) => ({ t: mm.t, del: () => setMiles((a) => a.filter((y) => y.id !== mm.id)) })), editing: s.msEdit === i, notEditing: s.msEdit !== i,
    start: () => set(() => ({ msEdit: i, msText: "" })), msText: s.msText, setMs: (e: React.ChangeEvent<HTMLInputElement>) => set(() => ({ msText: e.target.value })), msKd: (e: React.KeyboardEvent) => { if (e.key === "Enter") addMs(i); if (e.key === "Escape") set(() => ({ msEdit: null })); }, add: () => addMs(i) }));
  const piNo = s.piHist.length + 1;
  const pbHead = iters.map((i) => ({ t: `Iteration ${piNo}.${i}${i === cal.n ? " (IP)" : ""}`, d: iDates(i), bg: i === cal.n ? "#ffe14d" : "#eef2f7" }));
  const pbTot = iters.map((i) => { const l = Array.from({ length: N }, (_, k) => loadOf(k + 1, i)).reduce((a, b) => a + b, 0), c = Array.from({ length: N }, (_, k) => capOf(k + 1, i)).reduce((a, b) => a + b, 0), nf = FEAT.filter((f) => fSlot[f.id] === i).length; return { t: `${nf} feature${nf === 1 ? "" : "s"} done`, l: `${l} / ${c} pts`, c: l > c ? "#c8372d" : "#14123a" }; });
  const df = s.depFor ? by[s.depFor] : undefined, depFromOpts = [{ id: "", t: "Pick a team…" }, ...Array.from({ length: N }, (_, k) => k + 1).filter((n) => !df || n !== df.team).map((n) => ({ id: String(n), t: `Team ${n}` })), ...SVC.map(([k, nm]) => ({ id: k, t: nm }))].map((o) => ({ ...o, sel: o.id === s.depFrom }));
  const addDep = () => { const title = s.depText.trim(), from = s.depFrom; if (!df || !title || !from) return; const t: Ticket = { id: key(), type: "dep", title, parent: df.id, team: /^\d+$/.test(from) ? +from : 0, ...(/^\d+$/.test(from) ? {} : { svc: from as "ux" | "arch" }), iter: +s.depIter || null, pts: 0 }; set((y) => ({ tickets: [...y.tickets, t], kn: y.kn + 1, depFor: null, depText: "" })); flashIt(t.id); };
  // Drag to connect: pull a feature's red knob onto another team's feature, or onto any team's
  // iteration, and the dependency is made right there; a string follows the pointer meanwhile.
  const connect = (e: React.PointerEvent, f: Ticket) => {
    if (e.button) return;
    e.preventDefault(); e.stopPropagation();
    const knob = e.currentTarget as Element, from = () => { const r = knob.getBoundingClientRect(); return { x1: r.left + r.width / 2, y1: r.top + r.height / 2 }; };
    const { x1, y1 } = from();
    try { knob.setPointerCapture?.(e.pointerId); } catch { /* not capturable */ }
    let moved = false, px = x1, py = y1;
    // Near the top or bottom of the window the page scrolls, so a far team row is in reach.
    const tick = window.setInterval(() => {
      if (!moved) return;
      const d = py > window.innerHeight - 70 ? 22 : py < 90 ? -22 : 0;
      if (d) { window.scrollBy(0, d); draw(); }
    }, 30);
    const plan = (x: number, y: number): { hot: string | null; ok: boolean; why: string; make?: () => void } => {
      const at = targetAt(x, y);
      if (at.pb?.startsWith("f:")) {
        const g = by[at.pb.slice(2)];
        if (!g || g.id === f.id) return { hot: null, ok: false, why: "" };
        if (g.team === f.team) return { hot: at.pb, ok: false, why: `Same team: ${teamOf(f.team).name} plans this inside the team.` };
        return { hot: at.pb, ok: true, why: `${f.title} needs ${g.title} · ${teamOf(g.team).name}`, make: () => mk(g.title, String(g.team), fSlot[g.id] ?? null) };
      }
      if (at.row && at.col) {
        const pv = provider(at.row), it = at.col.startsWith("w:") ? +at.col.slice(2) : null;
        if (!pv.svc && pv.team === f.team) return { hot: `${at.row}|${at.col}`, ok: false, why: `Same team: ${teamOf(f.team).name} plans this inside the team.` };
        return { hot: `${at.row}|${at.col}`, ok: true, why: `${f.title} needs ${rowName(at.row)} · ${it ? iName(it) : "Next PI"}`, make: () => mk("", at.row!, it) };
      }
      // On a team board: a team in the dock above the wagons, or a wagon (then the team is picked in the card).
      if (at.dock) {
        const pv = provider(at.dock);
        if (!pv.svc && pv.team === f.team) return { hot: `dock:${at.dock}`, ok: false, why: `Same team: ${teamOf(f.team).name} plans this inside the team.` };
        return { hot: `dock:${at.dock}`, ok: true, why: `${f.title} needs ${rowName(at.dock)}`, make: () => mk("", at.dock!, f.iter ?? fSlot[f.id] ?? null) };
      }
      if (at.zone?.startsWith("w:") && !at.row) { const it = +at.zone.slice(2); return { hot: `wag:${it}`, ok: true, why: `${f.title} needs something by ${iName(it)} · pick the team next`, make: () => mk("", "", it) }; }
      return { hot: null, ok: false, why: "" };
    };
    let lx = x1, ly = y1;
    const mk = (title: string, row: string, iter: number | null) => set(() => ({ dpop: { id: null, parent: f.id, x: lx, y: ly, title, from: row, iter: iter ? String(iter) : "", note: "" }, note: "" }));
    const draw = () => { const p = plan(px, py); set(() => ({ wire: { ...from(), x2: px, y2: py, ok: p.ok, why: p.why }, hot: p.hot })); };
    const mv = (ev: PointerEvent) => {
      if (!moved && Math.abs(ev.clientX - x1) + Math.abs(ev.clientY - y1) < 6) return;
      moved = true; px = ev.clientX; py = ev.clientY;
      draw();
    };
    const end = (ev: PointerEvent | null) => {
      window.clearInterval(tick);
      window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", cancel);
      if (ev) { lx = ev.clientX; ly = ev.clientY; }
      const p = ev && moved ? plan(ev.clientX, ev.clientY) : null;
      set(() => ({ wire: null, hot: null }));
      if (!moved && ev) mk("", "", f.iter ?? fSlot[f.id] ?? null);
      else if (p?.ok) p.make!();
      else if (p?.why) set(() => ({ note: p.why }));
    };
    const up = (ev: PointerEvent) => end(ev), cancel = () => end(null);
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", cancel);
  };
  const editDep = (d: Ticket, x: number, y: number) => set(() => ({ sel: d.id, dpop: { id: d.id, parent: d.parent ?? "", x, y, title: d.title, from: d.svc ? d.svc : String(d.team), iter: d.iter ? String(d.iter) : "", note: d.note ?? "" } }));
  const dpop = (() => {
    const p = s.dpop;
    if (!p || typeof document === "undefined") return null;
    const owner = by[p.parent], ow = owner?.team ?? 0, pf = (q: Partial<DPop>) => set((t) => ({ dpop: t.dpop ? { ...t.dpop, ...q } : null }));
    const opts = [...Array.from({ length: N }, (_, k) => k + 1).filter((n) => n !== ow).map((n) => [String(n), teamOf(n).name]), ...SVC.map(([k, nm]) => [k, nm])];
    const close = () => set(() => ({ dpop: null }));
    const save = () => {
      if (!p.from) { set(() => ({ note: "Pick the team it comes from." })); return; }
      const pv = provider(p.from), title = p.title.trim() || `Needs ${rowName(p.from)}`, note = p.note.trim(), iter = +p.iter || null;
      if (p.id) upd(p.id, { title, team: pv.team, svc: pv.svc, iter, note: note || undefined });
      else { const id = key(), t: Ticket = { id, type: "dep", title, parent: p.parent, team: pv.team, ...(pv.svc ? { svc: pv.svc } : {}), iter, pts: 0, ...(note ? { note } : {}) }; set((y) => ({ tickets: [...y.tickets, t], kn: y.kn + 1, sel: id })); flashIt(id); }
      set(() => ({ dpop: null, note: `${title} · from ${rowName(p.from)}${iter ? ` by ${iName(iter)}` : ""}${p.id ? " updated" : " added"}.` }));
    };
    const del = () => { if (p.id) set((t) => ({ tickets: t.tickets.filter((x) => x.id !== p.id), dpop: null, sel: null })); };
    const W = 320, vw = window.innerWidth, vh = window.innerHeight, left = Math.max(8, Math.min(p.x + 12, vw - W - 8)), top = Math.max(8, Math.min(p.y + 12, vh - 330));
    const lab = { font: "800 10px ui-monospace,Menlo,monospace", letterSpacing: ".1em", color: "#5b5b6e" } as const;
    const fld = { width: "100%", boxSizing: "border-box", border: "2px solid #14123a", borderRadius: 8, padding: "6px 9px", font: "600 13px 'Instrument Sans',sans-serif", background: "#fff", color: "#14123a" } as const;
    const kd = (e: React.KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "Enter" && !(e.target instanceof HTMLTextAreaElement)) save(); };
    return createPortal(
      <div role="dialog" aria-label={p.id ? "Edit dependency" : "New dependency"} onKeyDown={kd} style={{ position: "fixed", left, top, width: W, zIndex: 70, background: "#fff", border: "2px solid #14123a", borderTop: "8px solid #c8102e", borderRadius: 10, boxShadow: "5px 5px 0 #14123a", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}><b style={{ font: "800 14px 'Familjen Grotesk',sans-serif" }}>{p.id ? "Dependency" : "New dependency"}</b><span style={{ fontSize: 12, color: "#5b5b6e", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>for {owner ? `${owner.id} · ${owner.title}` : "—"}</span></div>
        <label style={lab}>WHAT WE NEED<input autoFocus value={p.title} onChange={(e) => pf({ title: e.target.value })} placeholder={p.from ? `Needs ${rowName(p.from)}` : "e.g. Payment API ready"} style={{ ...fld, marginTop: 3 }} /></label>
        <div style={{ display: "flex", gap: 8 }}>
          <label style={{ ...lab, flex: 1 }}>FROM<select value={p.from} onChange={(e) => pf({ from: e.target.value })} style={{ ...fld, marginTop: 3 }}><option value="">Pick a team…</option>{opts.map(([k, nm]) => <option key={k} value={k}>{nm}</option>)}</select></label>
          <label style={{ ...lab, flex: 1 }}>NEEDED BY<select value={p.iter} onChange={(e) => pf({ iter: e.target.value })} style={{ ...fld, marginTop: 3 }}>{iters.map((i) => <option key={i} value={String(i)}>{iName(i)}</option>)}<option value="">Next PI</option></select></label>
        </div>
        <label style={lab}>NOTE<textarea value={p.note} onChange={(e) => pf({ note: e.target.value })} rows={3} placeholder="Why we need it, who to talk to, what done looks like" style={{ ...fld, marginTop: 3, resize: "vertical", font: "500 13px/1.35 'Instrument Sans',sans-serif" }} /></label>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <button onClick={save} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "6px 14px", font: "800 13px 'Instrument Sans',sans-serif", background: "#c8102e", color: "#fff", cursor: "pointer" }}>{p.id ? "Save" : "+ Add dependency"}</button>
          <button onClick={close} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "6px 12px", font: "700 13px 'Instrument Sans',sans-serif", background: "#fff", cursor: "pointer" }}>Cancel</button>
          {p.id ? <button onClick={del} style={{ marginLeft: "auto", border: 0, background: "none", color: "#c8372d", font: "700 12.5px 'Instrument Sans',sans-serif", cursor: "pointer" }}>Delete</button> : null}
        </div>
      </div>, document.body);
  })();
  const wire = s.wire && typeof document !== "undefined" ? createPortal(
    <svg aria-hidden style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", pointerEvents: "none", zIndex: 60 }}>
      <path d={`M${s.wire.x1},${s.wire.y1} C${s.wire.x1 + 60},${s.wire.y1} ${s.wire.x2 - 60},${s.wire.y2} ${s.wire.x2},${s.wire.y2}`} fill="none" stroke={s.wire.ok ? "#d0021b" : "#8a8a99"} strokeWidth={3} strokeDasharray={s.wire.ok ? "none" : "6 5"} />
      <circle cx={s.wire.x1} cy={s.wire.y1} r={6} fill="#d0021b" /><circle cx={s.wire.x2} cy={s.wire.y2} r={7} fill={s.wire.ok ? "#d0021b" : "#8a8a99"} stroke="#fff" strokeWidth={2} />
      {s.wire.why ? <foreignObject x={Math.min(s.wire.x2 + 14, (typeof window !== "undefined" ? window.innerWidth : 1200) - 300)} y={s.wire.y2 + 10} width={290} height={60}><div style={{ background: s.wire.ok ? "#14123a" : "#5b5b6e", color: "#fff", borderRadius: 10, padding: "5px 10px", font: "700 12px 'Instrument Sans',sans-serif", display: "inline-block" }}>{s.wire.ok ? "＋ " : ""}{s.wire.why}</div></foreignObject> : null}
    </svg>, document.body) : null;
  // On a team board: add a dependency or a risk to the selected feature or story, without leaving the board.
  const teamAdd = (() => {
    if (!cur || !selT || virt || (selT.type !== "feature" && selT.type !== "story")) return null;
    const f = selT.type === "feature" ? selT : selT.parent ? by[selT.parent] : undefined;
    const lab = { font: "700 11px ui-monospace,Menlo,monospace", color: "#5b5b6e", letterSpacing: ".1em" } as const;
    const inp = { flex: "1 1 160px", minWidth: 0, border: "2px solid #14123a", borderRadius: 99, padding: "6px 12px", font: "500 13px 'Instrument Sans',sans-serif" } as const;
    const selS = { border: "2px solid #14123a", borderRadius: 99, padding: "5px 8px", font: "600 12.5px 'Instrument Sans',sans-serif", background: "#fff", maxWidth: 150 } as const;
    const btn = (bg: string, fg: string) => ({ border: "2px solid #14123a", borderRadius: 99, padding: "5px 12px", font: "800 12.5px 'Instrument Sans',sans-serif", cursor: "pointer", background: bg, color: fg }) as const;
    const addD = () => { const title = s.depText.trim(), from = s.depFrom; if (!f || !title || !from) return; const t: Ticket = { id: key(), type: "dep", title, parent: f.id, team: /^\d+$/.test(from) ? +from : 0, ...(/^\d+$/.test(from) ? {} : { svc: from as "ux" | "arch" }), iter: +s.depIter || null, pts: 0 }; set((y) => ({ tickets: [...y.tickets, t], kn: y.kn + 1, depText: "" })); flashIt(t.id); };
    const addR = () => { const title = s.rkText.trim(); if (!title) return; const t: Ticket = { id: key(), type: "risk", title, parent: selT.id, team: selT.team, iter: selT.iter ?? null, pts: 0, roam: null }; set((y) => ({ tickets: [...y.tickets, t], kn: y.kn + 1, rkText: "" })); flashIt(t.id); };
    const its = s.tickets.filter((d) => (d.type === "dep" || d.type === "risk") && d.parent && (d.parent === selT.id || (f && d.parent === f.id)));
    return (
      <div style={{ padding: "4px 16px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={lab}>ADD TO THE BOARD</div>
        {f ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, background: "#fde0dc", border: "2px solid #14123a", borderRadius: 14, padding: "8px 10px" }}>
            <b style={{ fontSize: 13 }}>Dependency · {f.title} needs</b>
            <input value={s.depText} onChange={(e) => set(() => ({ depText: e.target.value }))} onKeyDown={(e) => { if (e.key === "Enter") addD(); }} placeholder="what, e.g. Payment API ready" style={{ ...inp, flex: "none", width: "100%", boxSizing: "border-box" }} />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <select value={s.depFrom} onChange={(e) => set(() => ({ depFrom: e.target.value }))} style={selS}>
                <option value="">from which team…</option>
                {Array.from({ length: N }, (_, k) => k + 1).filter((n) => n !== f.team).map((n) => <option key={n} value={String(n)}>{teamOf(n).name}</option>)}
                <option value="ux">UX</option><option value="arch">System Architecture</option>
              </select>
              <select value={s.depIter} onChange={(e) => set(() => ({ depIter: e.target.value }))} style={selS}>
                {iters.map((i) => <option key={i} value={String(i)}>by {iName(i)}</option>)}<option value="">Next PI</option>
              </select>
              <button onClick={addD} disabled={!s.depText.trim() || !s.depFrom} style={btn("#c8102e", "#fff")}>+ Dependency</button>
            </div>
          </div>
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 6, background: "#ffe3ef", border: "2px solid #14123a", borderRadius: 14, padding: "8px 10px" }}>
          <b style={{ fontSize: 13 }}>Risk on this {selT.type}</b>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <input value={s.rkText} onChange={(e) => set(() => ({ rkText: e.target.value }))} onKeyDown={(e) => { if (e.key === "Enter") addR(); }} placeholder="what could stop it" style={inp} />
            <button onClick={addR} disabled={!s.rkText.trim()} style={btn("#ff9fc6", "#14123a")}>+ Risk</button>
          </div>
        </div>
        {its.length ? <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>{its.map((d) => <div key={d.id} onClick={() => set(() => ({ sel: d.id }))} style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12.5, fontWeight: 600, cursor: "pointer", background: d.type === "dep" ? "#c8102e" : "#ff9fc6", color: d.type === "dep" ? "#fff" : "#14123a", borderRadius: 8, padding: "4px 8px" }}><span style={{ font: "800 9.5px ui-monospace,Menlo,monospace" }}>{d.type === "dep" ? `DEP · ${d.svc === "ux" ? "UX" : d.svc === "arch" ? "SYS ARCH" : teamOf(d.team).name} · ${d.iter ? iName(d.iter) : "Next PI"}` : `RISK · ${d.roam || "not ROAMed"}`}</span>{d.title}</div>)}</div> : null}
      </div>
    );
  })();
  const nDep = s.tickets.filter((t) => t.type === "dep").length, nOpenR = s.tickets.filter((t) => t.type === "risk" && !t.roam).length;
  const artVotes = [1, 2, 3, 4, 5].map((f) => Array.from({ length: N }, (_, k) => votes(k + 1)[f - 1]!).reduce((a, b) => a + b, 0)), artConf = voteAvg(artVotes);
  const nStrAll = DEPS.filter((d) => featOfT(d.parent)).length;
  const pbVals = {
    strBar: (
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ font: "700 11px ui-monospace,Menlo,monospace", color: "#5b5b6e", letterSpacing: ".1em" }}>STRINGS</span>
        <div style={{ display: "flex", gap: 2, background: "#f4f1ea", border: "2px solid #14123a", borderRadius: 99, padding: 3 }}>
          {([[false, "Selected card"], [true, `All ${nStrAll}`]] as [boolean, string][]).map(([k, l]) => (
            <button key={l} onClick={() => set(() => ({ strAll: k }))} style={{ border: 0, borderRadius: 99, padding: "4px 12px", font: "700 12.5px 'Instrument Sans',sans-serif", cursor: "pointer", background: s.strAll === k ? "#14123a" : "transparent", color: s.strAll === k ? "#fff" : "#14123a" }}>{l}</button>
          ))}
        </div>
        <span style={{ fontSize: 12.5, color: "#5b5b6e" }}>{s.strAll ? "Every dependency and risk is strung to its feature." : s.sel && pbLinks.length ? `Showing the ${pbLinks.length} string${pbLinks.length === 1 ? "" : "s"} of the selected card.` : "Click a feature to see its strings. To add one, drag its red + onto another team’s feature or iteration."}</span>
        {artVotes.some((x) => x) ? <span title={`${artVotes.reduce((a, b) => a + b, 0)} votes across the ART`} style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center", background: artConf >= 3 ? "#c8f5c8" : "#ffd6cf", border: "2px solid #14123a", borderRadius: 99, padding: "3px 12px", font: "700 12.5px 'Instrument Sans',sans-serif" }}>✋ ART confidence <b style={{ font: "800 15px 'Familjen Grotesk',sans-serif" }}>{artConf.toFixed(1)}</b> / 5</span> : null}
      </div>
    ),
    pbHead, pbMs, pbRows, pbTot, pbPaths: s.pbPaths, pbW: s.pbW, pbH: s.pbH, pbCols: `170px repeat(${iters.length}, minmax(170px, 1fr)) minmax(160px, .9fr)`, pbMin: 170 + iters.length * 170 + 160, nextPI: `PI ${piNo + 1} >>>`,
    pbStats: ([[FEAT.length, "features on the board"], [FEAT.length - pbAtRisk, "on track"], [pbAtRisk, "at risk or unplanned"], [nDep, "dependencies"], [nOpenR, "open risks"], [miles.length, "milestones"]] as [number, string][]).map(([val, l], k) => ({ v: val, l, bg: k === 2 && val ? "#ffd6cf" : k === 4 && val ? "#ff9fc6" : "#fff" })),
    pbEpics: [{ t: "All epics", c: "#14123a", bg: !pfE ? "#14123a" : "#fff", fg: !pfE ? "#fff" : "#14123a", meta: `${FEAT.length} features`, go: () => set(() => ({ pfEpic: "" })) }, ...shared.map((e) => ({ t: e.title, c: epCol(e.title), bg: pfE === e.title ? epCol(e.title) : "#fff", fg: pfE === e.title ? ink(epCol(e.title)) : "#14123a", meta: `${e.teams.length} team${e.teams.length === 1 ? "" : "s"} · ${e.pts} pts${e.obj && e.obj !== "No objective linked" ? ` · ${e.obj}` : ""}`, go: () => set(() => ({ pfEpic: pfE === e.title ? "" : e.title })) }))],
    wire, dpop, depOn: !!df,
    // On a team board: the other teams to drag a red + onto, to say we need something from them.
    dock: cur ? (
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, margin: "0 0 10px", padding: "8px 10px", border: "2px dashed #c8102e", borderRadius: 12, background: "#fff5f6" }}>
        <b style={{ font: "800 11px ui-monospace,Menlo,monospace", letterSpacing: ".08em", color: "#c8102e", marginRight: 4 }}>DEPENDENCIES</b>
        <span style={{ fontSize: 12.5, color: "#5b5b6e", marginRight: 6 }}>Drag a story's red <b style={{ color: "#d0021b" }}>+</b> onto the team you need, or onto a wagon:</span>
        {[...Array.from({ length: N }, (_, k) => k + 1).filter((n) => n !== cur).map((n) => [String(n), teamOf(n).name, teamOf(n).color]), ...SVC.map(([k, nm]) => [k, nm, "#8a8a99"])].map(([k, nm, c]) => {
          const hot = s.hot === `dock:${k}`, n = s.tickets.filter((d) => d.type === "dep" && (d.svc ? d.svc === k : String(d.team) === k) && by[d.parent ?? ""]?.team === cur).length;
          return <span key={k} data-dock={k} style={{ display: "inline-flex", alignItems: "center", gap: 6, border: `2px ${hot ? "dashed" : "solid"} ${hot ? (s.wire?.ok ? "#d0021b" : "#8a8a99") : "#14123a"}`, background: hot && s.wire?.ok ? "#ffe9ec" : "#fff", borderRadius: 99, padding: "4px 10px 4px 6px", font: "700 12.5px 'Instrument Sans',sans-serif", transform: hot ? "scale(1.06)" : "none", transition: "transform .12s" }}><i style={{ width: 14, height: 14, borderRadius: "50%", background: c, border: "2px solid #14123a", display: "block" }} />{nm}{n ? <b style={{ background: "#c8102e", color: "#fff", borderRadius: 99, padding: "0 6px", font: "800 10.5px ui-monospace,Menlo,monospace" }} title={`${n} dependenc${n > 1 ? "ies" : "y"} on ${nm}`}>{n}</b> : null}</span>;
        })}
      </div>) : null, depTitle: df ? `${df.id} · ${df.title} (Team ${df.team})` : "", depFromOpts, depFromVal: s.depFrom, setDepFrom: (e: React.ChangeEvent<HTMLSelectElement>) => set(() => ({ depFrom: e.target.value })), depIterOpts: [...iters.map((i) => ({ id: String(i), t: `${iName(i)} · ${iDates(i)}` })), { id: "", t: "Next PI" }].map((o) => ({ ...o, sel: o.id === s.depIter })), depIterVal: s.depIter, setDepIter: (e: React.ChangeEvent<HTMLSelectElement>) => set(() => ({ depIter: e.target.value })),
    teamAdd, depText: s.depText, setDepText: (e: React.ChangeEvent<HTMLInputElement>) => set(() => ({ depText: e.target.value })), depKd: (e: React.KeyboardEvent) => { if (e.key === "Enter") addDep(); }, addDep, cancelDep: () => set(() => ({ depFor: null })),
  };
  const hint: Record<string, string> = { "?": "Not enough information", "∞": "Too big, split it", 100: "Huge", 40: "Very large" };
  const v = {
    needSetup: !s.teams || s.view === "setup", inRoom: !!s.teams && s.view !== "setup", draft: s.draft, draftChips: Array.from({ length: s.draft }, (_, k) => teamOf(k + 1)),
    draftUp: () => set((t) => ({ draft: Math.min(8, t.draft + 1) })), draftDown: () => set((t) => ({ draft: Math.max(2, t.draft - 1) })),
    assignPanel: s.teams ? (() => {
      // Hand out features: each feature (with its stories, risks and dependencies) goes to one team in one
      // click, with every team's share of points against its capacity in view.
      const FT = s.tickets.filter((t) => t.type === "feature"), ptsOf = (f: Ticket) => s.tickets.filter((x) => x.type === "story" && x.parent === f.id).reduce((a, x) => a + x.pts, 0);
      const nOf = (f: Ticket) => s.tickets.filter((x) => x.type === "story" && x.parent === f.id).length;
      const teamsN = Array.from({ length: N }, (_, k) => k + 1), capT = (n: number) => iters.reduce((a, i) => a + tgtOf(n, i), 0);
      const share = (n: number) => FT.filter((f) => f.team === n).reduce((a, f) => a + ptsOf(f), 0);
      const balance = () => { const load: Record<number, number> = Object.fromEntries(teamsN.map((n) => [n, 0])), plan: Record<string, number> = {};
        [...FT].sort((a, b) => ptsOf(b) - ptsOf(a) || nOf(b) - nOf(a)).forEach((f) => { const n = teamsN.reduce((best, m) => ((load[m]! + 1) / (capT(m) || 1) < (load[best]! + 1) / (capT(best) || 1) ? m : best), 1); plan[f.id] = n; load[n]! += ptsOf(f) || 1; });
        set((t) => { const top = (x: Ticket): string | null => { let c: Ticket | undefined = x; for (let g = 0; g < 6 && c; g++) { if (plan[c.id]) return c.id; c = c.parent ? t.tickets.find((y) => y.id === c!.parent) : undefined; } return null; };
          return { tickets: t.tickets.map((x) => { const f = x.type === "dep" ? null : top(x); return f ? { ...x, team: plan[f]!, iter: null } : x; }) }; }); };
      const lab = { font: "700 12px ui-monospace,Menlo,monospace", color: "#5b5b6e", letterSpacing: ".1em" } as const;
      const un = FT.filter((f) => !f.team).length;
      return (
        <div id="assign" style={{ marginTop: 30 }}>
          <div style={{ ...lab, margin: "0 0 10px" }}>ASSIGN FEATURES TO TEAMS</div>
          <div style={{ background: "#fff", border: "2px solid #14123a", borderRadius: 20, boxShadow: "5px 5px 0 #14123a", padding: "14px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "stretch" }}>
              {teamsN.map((n) => { const tm = teamOf(n), l = share(n), c = capT(n), over = l > c; return (
                <div key={n} style={{ flex: "1 1 150px", border: "2px solid #14123a", borderRadius: 14, padding: "6px 10px", background: "#fbf9f4" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, font: "800 15px 'Familjen Grotesk',sans-serif" }}><i style={{ width: 14, height: 14, borderRadius: "50%", background: tm.color, border: "2px solid #14123a" }} />{tm.name}<span style={{ marginLeft: "auto", font: "700 11px ui-monospace,Menlo,monospace", color: over ? "#c8372d" : "#5b5b6e" }}>{l}/{c} pts</span></div>
                  <div style={{ height: 6, borderRadius: 99, background: "#14123a14", overflow: "hidden", marginTop: 5 }}><i style={{ display: "block", height: "100%", width: `${Math.min(100, c ? (l / c) * 100 : 0)}%`, background: over ? "#c8372d" : tm.color }} /></div>
                  <div style={{ fontSize: 12, color: "#5b5b6e", marginTop: 3 }}>{FT.filter((f) => f.team === n).length} features</div>
                </div>); })}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <button onClick={balance} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "6px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer", background: "#ffe14d" }}>Balance by points</button>
              <button onClick={() => FT.forEach((f) => f.team && moveTeam(f.id, 0, true))} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "6px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer", background: "#fff" }}>All back to the ART backlog</button>
              {SCN[s.scn]?.features || (SCN[s.scn]?.own && s.backlog?.length) ? (s.reseed ? (
                <span style={{ display: "flex", gap: 6, alignItems: "center", background: "#ffd6cf", border: "2px solid #14123a", borderRadius: 99, padding: "3px 6px 3px 12px", fontSize: 13, fontWeight: 600 }}>Replace every feature, story, risk and dependency with the {SCN[s.scn]!.name} backlog? Team PI objectives stay.
                  <button onClick={() => { const kn = { n: s.kn }, fresh = seedRoom(N, s.scn, epics, kn, s.backlog).filter((t) => t.type !== "pio"); set((t) => ({ tickets: [...t.tickets.filter((x) => x.type === "pio"), ...fresh], kn: kn.n, reseed: false, sel: null })); }} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "4px 12px", fontWeight: 800, fontSize: 12.5, cursor: "pointer", background: "#c8372d", color: "#fff" }}>Yes, reload</button>
                  <button onClick={() => set(() => ({ reseed: false }))} style={{ border: 0, background: "none", cursor: "pointer", fontWeight: 700, fontSize: 12.5 }}>Cancel</button></span>
              ) : <button onClick={() => set(() => ({ reseed: true }))} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "6px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer", background: "#fff" }}>Reload features from the {SCN[s.scn]!.own ? "uploaded backlog" : "handout"}</button>) : null}
              <span style={{ fontSize: 13, color: "#5b5b6e" }}>{un ? `${un} feature${un === 1 ? "" : "s"} not assigned yet.` : "Every feature has a team."} A feature takes its stories and risks with it; a dependency stays with the team that owes it. Capacity is the planned target{lf < 1 ? ` at ${Math.round(lf * 100)}% load` : ""}.</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {FT.map((f) => (
                <div key={f.id} style={{ display: "flex", gap: "6px 12px", alignItems: "center", flexWrap: "wrap", borderTop: "1px dashed #14123a22", padding: "7px 0" }}>
                  <span style={{ font: "700 11px ui-monospace,Menlo,monospace", color: "#5b5b6e", minWidth: 52 }}>{f.id}</span>
                  <span style={{ flex: "1 1 220px", minWidth: 0, fontWeight: 700, fontSize: 14 }}>{f.en ? "⚙ " : ""}{f.title}<span style={{ fontWeight: 500, fontSize: 12, color: "#5b5b6e" }}> · {nOf(f)} stories · {ptsOf(f)} pts</span></span>
                  <select value={f.parent ?? ""} onChange={(e) => upd(f.id, { parent: e.target.value || undefined })} aria-label={`Epic of ${f.title}`} style={{ maxWidth: 190, border: "2px solid #14123a", borderRadius: 99, padding: "5px 10px", font: "600 12.5px 'Instrument Sans',sans-serif", background: f.parent ? "#fff" : "#fff4c2", color: "#14123a" }}>
                    <option value="">Epic: none yet</option>
                    {[...epicS, ...epicT].map((o) => <option key={o.id} value={o.id}>{o.t}</option>)}
                    {f.parent && ![...epicS, ...epicT].some((o) => o.id === f.parent) ? <option value={f.parent}>{by[f.parent]?.title ?? f.parent}</option> : null}
                  </select>
                  <div style={{ display: "flex", gap: 3, background: "#f4f1ea", border: "2px solid #14123a", borderRadius: 99, padding: 3, flexWrap: "wrap" }}>
                    {[0, ...teamsN].map((n) => { const on = f.team === n, c = n ? teamOf(n).color : "#8a8a99"; return (
                      <button key={n} onClick={() => moveTeam(f.id, n, true)} title={n ? teamOf(n).name : "ART backlog"} style={{ border: 0, borderRadius: 99, padding: "4px 11px", font: "700 12.5px 'Instrument Sans',sans-serif", cursor: "pointer", background: on ? c : "transparent", color: on ? ink(c) : "#14123a" }}>{n ? teamOf(n).name.replace(/^Team /, "T") : "Backlog"}</button>); })}
                  </div>
                </div>
              ))}
              {!FT.length ? <span style={{ fontSize: 13, color: "#8a8a99" }}>No features yet. Choose a simulation or load your own backlog, then press Start planning.</span> : null}
            </div>
          </div>
        </div>
      );
    })() : null,
    startLabel: s.teams ? "Go to the planning room" : "Start planning",
    startRoom: start, resize: () => set(() => ({ view: "setup" })), teamCount: N, showNav: false,
    nIter: cal.n, calN: cal.n, calStart: cal.start, calOpen: s.calOpen, toggleCal: () => set((t) => ({ calOpen: !t.calOpen })), calBtnBg: s.calOpen ? "#ffe14d" : "#fff",
    setStart: (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.value) setCal({ start: e.target.value }); }, nUp: () => setCal({ n: cal.n + 1 }), nDown: () => setCal({ n: cal.n - 1 }),
    calWeeks: ([1, 2, 3] as const).map((w) => ({ n: `${w} ${w === 1 ? "week" : "weeks"}`, bg: cal.weeks === w ? "#14123a" : "transparent", fg: cal.weeks === w ? "#fff" : "#14123a", go: () => setCal({ weeks: w }) })),
    calPreview: iters.map((i) => ({ name: iName(i), dates: iDates(i), bg: i === cal.n ? "#ffe14d" : "#fbf9f4" })),
    piRange: dSpan(dAdd(cal.start, 0), iEnd(cal, cal.n)), scnName: SCN[s.scn]!.name,
    // Whether this page hears changes the moment they happen, and whose room it is.
    liveText: live ? "LIVE" : "REFRESHING EVERY 3 S", liveBg: live ? "#5ff0e0" : "#ffe14d", liveTitle: live ? "Connected: other teams' changes show the moment they are saved." : "No live stream from the server right now: the page checks for changes every few seconds.",
    roomText: docKey === "planning-room" ? "WORKSPACE ROOM · NOT WHAT STUDENT LINKS SEE" : "CLASS ROOM", roomTitle: docKey === "planning-room" ? "This is the workspace's planning room under Plan. A class's students work in the class's own room: open it from the class exercise." : "The planning room of this class: students' links work here.",
    scenarios: Object.keys(SCN).map((k) => { const S = SCN[k]!; const fs = S.own ? (s.backlog ?? []) : S.features; return { name: S.name, blurb: S.blurb, meta: fs ? (fs.length ? `${fs.length} FEATURES · ${storyCount(fs)} STORIES${S.pios.length ? ` · ${S.pios.length} OBJECTIVES` : ""}` : "UPLOAD OR CONNECT") : S.feats.length ? `${S.feats.length} FEATURES · ${S.pios.length} OBJECTIVES` : "NO SEED DATA", bg: s.scn === k ? "#ffe14d" : "#fff", sh: s.scn === k ? "5px 5px 0 #14123a" : "none", go: () => set(() => ({ scn: k })) }; }),
    planBar: (() => {
      const vs = votes(ct), avg = voteAvg(vs), tot = vs.reduce((a, b) => a + b, 0), cp = iters.reduce((a, i) => a + capOf(ct, i), 0), tg = iters.reduce((a, i) => a + tgtOf(ct, i), 0), ld = iters.reduce((a, i) => a + loadOf(ct, i), 0);
      const vote = (f: number, d: number) => set((x) => ({ caps: { ...x.caps, [`${ct}:conf${f}`]: Math.max(0, (x.caps[`${ct}:conf${f}`] ?? 0) + d) } }));
      const box = { background: "#fff", border: "2px solid #14123a", borderRadius: 18, boxShadow: "4px 4px 0 #14123a", padding: "10px 14px", display: "flex", gap: "8px 14px", alignItems: "center", flexWrap: "wrap", flex: "1 1 340px", minWidth: 0 } as const;
      const lab = { font: "700 11px ui-monospace,Menlo,monospace", color: "#5b5b6e", letterSpacing: ".1em" } as const;
      return (
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div style={box}>
            <span style={lab}>LOAD FACTOR</span>
            <div style={{ display: "flex", gap: 2, background: "#f4f1ea", border: "2px solid #14123a", borderRadius: 99, padding: 3 }}>
              {[1, 0.9, 0.8, 0.7].map((k) => <button key={k} onClick={() => set(() => ({ lf: k === 1 ? undefined : k }))} style={{ border: 0, borderRadius: 99, padding: "4px 11px", font: "700 13px 'Instrument Sans',sans-serif", cursor: "pointer", background: lf === k ? "#14123a" : "transparent", color: lf === k ? "#fff" : "#14123a" }}>{Math.round(k * 100)}%</button>)}
            </div>
            <span style={{ fontSize: 13, lineHeight: 1.35 }}>Plan to <b>{tg}</b> of <b>{cp}</b> pts · loaded <b style={{ color: ld > cp ? "#c8372d" : ld > tg ? "#b26a00" : "#2e8b57" }}>{ld}</b>{lf < 1 ? ` · ${cp - tg} pts kept for the unexpected` : ""}</span>
          </div>
          <div style={box}>
            <span style={lab}>CONFIDENCE VOTE</span>
            <div style={{ display: "flex", gap: 4 }}>
              {[1, 2, 3, 4, 5].map((f) => (
                <span key={f} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <button onClick={() => vote(f, 1)} onContextMenu={(e) => { e.preventDefault(); vote(f, -1); }} title={`Add a ${f}-finger vote (right-click to remove one)`} style={{ width: 34, height: 34, borderRadius: 10, border: "2px solid #14123a", background: f <= 2 ? "#ffd6cf" : f === 3 ? "#fff4c2" : "#c8f5c8", font: "800 16px 'Familjen Grotesk',sans-serif", cursor: "pointer" }}>{f}</button>
                  <b style={{ font: "700 11px ui-monospace,Menlo,monospace" }}>{vs[f - 1]}</b>
                </span>
              ))}
            </div>
            <span style={{ fontSize: 13, lineHeight: 1.35 }}>{tot ? <>Average <b style={{ font: "800 16px 'Familjen Grotesk',sans-serif", color: avg >= 3 ? "#2e8b57" : "#c8372d" }}>{avg.toFixed(1)}</b> from {tot} vote{tot === 1 ? "" : "s"}{vs[0]! + vs[1]! ? ` · hear the ${vs[0]! + vs[1]!} with 1–2 fingers` : ""}</> : "Count the fingers: click a number once per person."}</span>
            {tot ? <button onClick={() => set((x) => ({ caps: Object.fromEntries(Object.entries(x.caps).filter(([k]) => !k.startsWith(`${ct}:conf`))) }))} style={{ border: 0, background: "none", cursor: "pointer", fontSize: 12, color: "#5b5b6e", textDecoration: "underline" }}>Reset</button> : null}
          </div>
        </div>
      );
    })(),
    capacityPanel: (() => {
      const tc = s.teamCap?.[String(ct)];
      const setTc = (next: TeamCap | undefined) => set((t) => { const all = { ...(t.teamCap ?? {}) }; if (next) all[String(ct)] = next; else delete all[String(ct)]; return { teamCap: all }; });
      const pts = tc ? capPts(tc) : null;
      const btn = { border: "2px solid #14123a", borderRadius: 99, padding: "6px 12px", fontWeight: 700, fontSize: 13, cursor: "pointer", background: "#fff" } as const;
      return (
        <div style={{ margin: "0 0 12px", background: "#fff", border: "2px solid #14123a", borderRadius: 18, boxShadow: "4px 4px 0 #14123a", padding: "10px 16px" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span style={{ font: "700 11px ui-monospace, Menlo, monospace", letterSpacing: ".1em", color: "#5b5b6e" }}>TEAM CAPACITY</span>
            <b style={{ fontSize: 15 }}>{pts !== null ? `${Math.round(pts)} points per iteration` : "Not calculated: the default gauges apply"}</b>
            <span style={{ flex: 1 }} />
            <button onClick={() => set((t) => ({ capOpen: !t.capOpen }))} style={{ ...btn, background: s.capOpen ? "#ffe14d" : "#fff" }}>{s.capOpen ? "Close calculator" : "Calculate capacity"}</button>
          </div>
          {s.capOpen ? (
            <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
              <div style={{ fontSize: 13, lineHeight: 1.45, color: "#14123a" }}>
                For every full-time Agile Team member contributing to solution development, give the team {perPerson} points per {cal.weeks}-week iteration; adjust for part-time members. Subtract one point for every vacation day and holiday. Assign one point to a story that takes about half a day to develop and half a day to test and validate, and estimate every other story relative to it.
              </div>
              {tc ? (
                <>
                  <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
                    <thead>
                      <tr style={{ font: "700 11px ui-monospace, Menlo, monospace", letterSpacing: ".08em", color: "#5b5b6e", textAlign: "left" }}>
                        <th style={{ padding: "4px 6px" }}>ROLE</th><th style={{ padding: "4px 6px" }}>PEOPLE</th><th style={{ padding: "4px 6px" }}>AVAILABILITY</th><th style={{ padding: "4px 6px" }}>COUNTS</th><th style={{ padding: "4px 6px", textAlign: "right" }}>POINTS</th><th />
                      </tr>
                    </thead>
                    <tbody>
                      {tc.rows.map((r, i) => {
                        const up = (patch: Partial<TeamCap["rows"][number]>) => setTc({ ...tc, rows: tc.rows.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                        return (
                          <tr key={i} style={{ borderTop: "1px solid #eee8da" }}>
                            <td style={{ padding: "4px 6px" }}><input value={r.r} onChange={(e) => up({ r: e.target.value })} style={{ width: "100%", border: "1px solid #c9c5d6", borderRadius: 8, padding: "4px 8px", font: "inherit" }} /></td>
                            <td style={{ padding: "4px 6px" }}><input type="number" min={0} value={r.n} onChange={(e) => up({ n: Math.max(0, +e.target.value || 0) })} style={{ width: 64, border: "1px solid #c9c5d6", borderRadius: 8, padding: "4px 8px", font: "inherit" }} /></td>
                            <td style={{ padding: "4px 6px" }}>
                              <select value={String(r.a)} onChange={(e) => up({ a: +e.target.value })} style={{ border: "1px solid #c9c5d6", borderRadius: 8, padding: "4px 8px", font: "inherit", background: "#fff" }}>
                                {[100, 75, 50, 25].map((a) => <option key={a} value={a}>{a}%</option>)}
                              </select>
                            </td>
                            <td style={{ padding: "4px 6px" }}><label style={{ display: "flex", gap: 6, alignItems: "center" }}><input type="checkbox" checked={r.on} onChange={(e) => up({ on: e.target.checked })} /> {r.on ? "yes" : "no"}</label></td>
                            <td style={{ padding: "4px 6px", textAlign: "right", fontWeight: 700 }}>{r.on ? Math.round((+r.n || 0) * perPerson * ((+r.a || 0) / 100) * 10) / 10 : 0}</td>
                            <td style={{ padding: "4px 6px" }}><button onClick={() => setTc({ ...tc, rows: tc.rows.filter((_, j) => j !== i) })} aria-label={`Remove ${r.r}`} style={{ ...btn, padding: "2px 8px" }}>×</button></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <button onClick={() => setTc({ ...tc, rows: [...tc.rows, { r: "Team member", n: 1, a: 100, on: true }] })} style={btn}>+ Role</button>
                    <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 14 }}>
                      Vacation and holiday days this iteration
                      <input type="number" min={0} value={tc.vac} onChange={(e) => setTc({ ...tc, vac: Math.max(0, +e.target.value || 0) })} style={{ width: 64, border: "1px solid #c9c5d6", borderRadius: 8, padding: "4px 8px", font: "inherit" }} />
                    </label>
                    <span style={{ flex: 1 }} />
                    <b style={{ fontSize: 16 }}>{Math.round(pts!)} points per iteration</b>
                    <button onClick={() => setTc(undefined)} style={btn}>Back to defaults</button>
                  </div>
                  <div style={{ fontSize: 12.5, color: "#5b5b6e" }}>Applies to every wagon of {tm.name}, including the IP iteration. The gauge's − and + still adjust a single iteration on top of this.</div>
                </>
              ) : (
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button onClick={() => setTc(structuredClone(SAMPLE_TEAM))} style={{ ...btn, background: "#ffe14d" }}>Start from the example team (3 developers, 2 testers, PO, SM)</button>
                  <button onClick={() => setTc({ rows: [{ r: "Team member", n: 1, a: 100, on: true }], vac: 0 })} style={btn}>Start empty</button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      );
    })(),
    ownBacklog: SCN[s.scn]?.own ? (
      <div style={{ marginTop: 14, background: "#fff", border: "2px solid #14123a", borderRadius: 20, boxShadow: "5px 5px 0 #14123a", padding: "14px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ font: "700 11px ui-monospace, Menlo, monospace", color: "#5b5b6e", letterSpacing: ".1em" }}>YOUR OWN BACKLOG</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <label style={{ border: "2px solid #14123a", borderRadius: 99, padding: "8px 16px", fontWeight: 700, fontSize: 14, cursor: "pointer", background: "#ffe14d" }}>
            Upload spreadsheets or CSV
            <input type="file" multiple accept=".xlsx,.csv,.tsv,.txt" style={{ display: "none" }} onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
          </label>
          <button onClick={() => void pull("jira")} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "8px 16px", fontWeight: 700, fontSize: 14, cursor: "pointer", background: "#fff" }}>Pull from Jira</button>
          <button onClick={() => void pull("ado")} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "8px 16px", fontWeight: 700, fontSize: 14, cursor: "pointer", background: "#fff" }}>Pull from Azure DevOps</button>
          {s.backlog?.length ? <button onClick={() => set(() => ({ backlog: undefined, note: "" }))} style={{ border: "2px solid #14123a", borderRadius: 99, padding: "8px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer", background: "#f4f1ea" }}>Clear</button> : null}
          <span style={{ fontSize: 13, color: s.busy ? "#5b5b6e" : "#14123a" }}>{s.busy || s.note}</span>
        </div>
        <div style={{ fontSize: 13, color: "#5b5b6e", lineHeight: 1.4 }}>One file per feature in the handout layout (Item Name, Item Description, Item Type with SIZE and Feature lines), or one sheet with Feature, Title, Description, Type and Points columns. Jira and Azure DevOps use the server's connection: features with the stories under them.</div>
        {s.backlog?.length ? (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {s.backlog.map((f) => (
              <span key={`${f.n}-${f.title}`} style={{ border: "2px solid #14123a", borderRadius: 12, padding: "4px 10px", fontSize: 13, background: "#fbf9f4" }}>
                <b>{f.title}</b> · {f.stories.length} {f.stories.length === 1 ? "story" : "stories"}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    ) : null,
    goYard: () => set(() => ({ view: "yard", sel: null })), yardBg: s.view === "yard" ? "#14123a" : "#fff", yardFg: s.view === "yard" ? "#fff" : "#14123a", rail, q: s.q, setQ: (e: React.ChangeEvent<HTMLInputElement>) => set(() => ({ q: e.target.value })), results, hasResults: results.length > 0,
    // The ART backlog: features (and epics, capabilities) nobody has taken yet, to pull into a team.
    backlog: s.tickets.filter((t) => t.team === 0 && t.type !== "story" && t.type !== "pio" && t.type !== "risk").map((t) => ({ ...mkCard(t), pts: "" })),
    backlogStories: s.tickets.filter((t) => t.team === 0 && t.type === "story").length,
    // PI objectives, the ART roll-up and predictability (template), the tracking tree and the parent cards.
    ...predVals, ...pbVals, isObjs, isClass, isTpl: !isClass, ctxLabel: isClass ? "CLASS SIMULATION" : "TEMPLATE · FULL BOARD", ctxBg: isClass ? "#7b44f5" : "#fff", ctxFg: isClass ? "#fff" : "#14123a", ctxSwitch: isClass ? "Opened from a class: team PI objectives, no ART roll-up or predictability report." : "The full board: ART PI objectives, predictability and the epic view.", toggleCtx: () => undefined,
    artList, artEmpty: !AO.length, artCount: AO.length, artCBV, artUBV, artStat: `${AO.length} OBJECTIVE${AO.length === 1 ? "" : "S"} · ${linkedP.length}/${allP.length} TEAM OBJECTIVES ROLLED UP`,
    artText: s.artText, setArtText: (e: React.ChangeEvent<HTMLInputElement>) => set(() => ({ artText: e.target.value })), artKd: (e: React.KeyboardEvent) => { if (e.key === "Enter") addArt(); }, addArt, synth, canSynth: allP.some((p) => !aoIds.has(p.art ?? "")), objSheets, teamSheets, artABV: artAny ? artABV : "—", artAbvFoot: artAny ? "#7fe08a" : "#c8f5c833", artStamp: artPred.stamp, artStampL: artPred.stampL, artStampC: artPred.stampC,
    goObjs: () => set(() => ({ view: "objs", sel: null })), objsBg: isObjs ? "#14123a" : "#fff", objsFg: isObjs ? "#fff" : "#14123a",
    top, featRows, note: s.note,
    parents: selT && selT.type === "story" ? chain.filter((n: any) => /(FEATURE|CAPABILITY|EPIC)$/.test(n.kind)).map((n: any) => ({ ...n, kind: String(n.kind).replace(/^ENABLER /, "") })) : [], hasParents: !!(selT && selT.type === "story" && chain.some((n: any) => /(FEATURE|CAPABILITY|EPIC)$/.test(n.kind))),
    kinds: ([["epic", "Epic"], ["capability", "Capability"], ["feature", "Feature"], ["story", "Story"], ["risk", "Risk"], ["pio", "PI objective"]] as const).map(([k, n]) => ({ n, dot: k === "risk" ? "#f8a08a" : k === "pio" ? "#5ff0e0" : col({ type: k, en: s.en }), bg: s.kind === k ? "#ffe14d" : "transparent", fg: s.kind === k ? "#14123a" : "#fff", go: () => set(() => ({ kind: k, parentSel: "" })) })),
    toggleNewEn: () => set((t) => ({ en: !t.en })), enBg: s.en ? "#ffe14d" : "transparent", enFg: s.en ? "#14123a" : "#fff",
    newText: s.newText, setNew: (e: React.ChangeEvent<HTMLInputElement>) => set(() => ({ newText: e.target.value })), newKey: (e: React.KeyboardEvent) => { if (e.key === "Enter") addT(ps); }, addTicket: () => addT(ps),
    newHint: `${tm.name}: new ${s.en && s.kind !== "risk" ? "enabler " : ""}${s.kind}…`, hasParentPick: s.kind !== "epic", parentOpts: parentOpts.map((o) => ({ ...o, sel: o.id === ps })), parentVal: ps, setParent: (e: React.ChangeEvent<HTMLSelectElement>) => set(() => ({ parentSel: e.target.value })), parentLabel: ({ capability: "Epic", feature: "Epic / capability", story: "Feature" } as Record<string, string>)[s.kind] ?? "Relates to",
    legStd: legend(false), legEn: legend(true), hasCustom: Object.keys(s.colors ?? {}).length > 0, resetColors: () => set(() => ({ colors: {} })),
    showFull: !!selT && s.full, facts, form, etypes, parentOptsW, openFull: () => set(() => ({ full: true })), closeFull: () => set(() => ({ full: false })), stopClick: (e: React.SyntheticEvent) => e.stopPropagation(),
    fullTitle: (e: React.ChangeEvent<HTMLTextAreaElement>) => selT && upd(selT.id, { title: e.target.value }), fullNote: (e: React.ChangeEvent<HTMLTextAreaElement>) => selT && upd(selT.id, { note: e.target.value }), prevT: () => stepT(-1), nextT: () => stepT(1),
    showColl: !!cp, collSummary, hasSummary: !!collSummary, collTitle: cp?.title ?? "", collColor: cp ? col(cp) : "#fff", collFg: cp ? ink(col(cp)) : "#14123a", collKind: cp ? (cp.en ? "ENABLER " : "") + cp.type.toUpperCase() : "", collRows, collEmpty: !collRows.length, collN: collRows.length, collAdd: kidT ? `Add ${kidT}` : "", canAddKid: !!kidT, collText: s.collText, setCollText: (e: React.ChangeEvent<HTMLInputElement>) => set(() => ({ collText: e.target.value })), collKey: (e: React.KeyboardEvent) => { if (e.key === "Enter") addKid(); }, addKid, collEnBg: s.collEn ? "#ffe14d" : "#fff", toggleCollEn: () => set((t) => ({ collEn: !t.collEn })), closeColl: () => set(() => ({ coll: null })),
    isYard: s.view === "yard", isTeam: !!cur, yard, shared, team: tm, wagons, yardTickets: yt, yardEmpty: !yt.length, risks: rks, noRisks: !rks.length, pios, cBV, reliab: aBV ? `${Math.round((cBV / aBV) * 100)}% reliability` : "no BV yet",
    addPio: () => set((x) => ({ tickets: [...x.tickets, { id: `TY-${x.kn + 1}`, type: "pio", title: "New objective", team: ct, bv: 0, commit: true, pts: 0, iter: null }], kn: x.kn + 1 })),
    pokerA: POKER.slice(0, 6).map((val, k) => mkPk(val, k, 2.5)), pokerB: POKER.slice(6).map((val, k) => mkPk(val, k, 2)),
    poker: <PokerTable story={pk ? { id: pk.id, title: pk.title, pts: pk.pts, ...(pk.est ? { est: pk.est } : {}) } : null} stories={s.tickets.filter((t) => t.type === "story" && t.team === ct).map((t) => ({ id: t.id, title: t.title, pts: t.pts, ...(t.est ? { est: t.est } : {}) }))} cards={POKER} hint={hint} onSet={(val) => pk && upd(pk.id, typeof val === "number" ? { pts: val, est: "" } : { pts: 0, est: String(val) })} onPick={(id) => set(() => ({ sel: id }))} />,
    pokerFor: pk ? `Sizing: ${pk.title}${pk.est ? ` · ${hint[pk.est]}` : pk.pts >= 40 ? ` · ${hint[pk.pts]}` : ""}` : "Click a story, then a card.",
    checks: ck.map(([t, ok]) => ({ t, fg: ok ? "#fff" : "#a9a7d6", bg: ok ? "#5ff0e0" : "transparent", mark: ok ? "✓" : "" })), doneCount: ck.filter((x) => x[1]).length,
    hasSel: !!selT, sel, chain, down, noDown: !down.length, closeSel: () => set(() => ({ sel: null })),
    delSel: () => { const d = s.sel ? by[s.sel] : undefined; if (cur && d?.type === "dep" && by[d.parent ?? ""]?.team !== cur) { set(() => ({ note: "Another team asked for this dependency: they change or withdraw it on their board." })); return; } set((t) => ({ tickets: t.tickets.filter((x) => x.id !== t.sel && x.parent !== t.sel), sel: null })); },
    ghost: !!g, gx: g?.x ?? 0, gy: g?.y ?? 0, gt: g && by[g.id] ? by[g.id]!.title : "",
  };
  return (
    <div style={page("#f4f1ea")}>
      <style>{`@keyframes glow{0%,100%{box-shadow:0 0 0 0 #ff3d8f}50%{box-shadow:0 0 0 7px transparent}}@keyframes rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}@keyframes unfold{from{opacity:0;transform:perspective(1200px) rotateX(-70deg) scale(.9);transform-origin:top center}to{opacity:1;transform:none}}@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes deal{from{opacity:0;transform:translate(-50px,-70px) rotate(-14deg)}to{opacity:1;transform:none}}`}</style>
      <Note text={error} />
      <PlanningRoomView v={v} />
    </div>
  );
}
