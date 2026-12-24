"use client";

// The exercise boards of the Agile Product Management class that have no board elsewhere, each laid
// out after the course's Remote Group Document Template:
// - apm-canvas: a canvas of zones that take stickies, in the shape of the template's canvas (the
//   stakeholder mind map, the Persona Canvas, the Value Proposition Canvas, the Business Model
//   Canvas, the cover story, The Golden Circle, the whole product model, Prune the Product Tree);
// - apm-sort: cards sorted into columns (Give Them a Hot Tub, the business value matrix, the parts
//   of the Lean business case from less to more useful, the Let's grow! clusters);
// - apm-rhythm: the market rhythms chart, demand per quarter for each market and the hardware
//   release, drawn as lines.
// Each board keeps what the group does in the frame's state.

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { BoardProps } from "@/components/exercise-boards";

const INK = "#0d1815";
const TEAL = "#0b3d4c";
const SANS = "'Helvetica Neue',Helvetica,Arial";
const MONO = "600 11px 'JetBrains Mono'";
const str = (v: unknown) => (typeof v === "string" ? v : "");
type Item = { id: string; text?: string; tone?: number; [k: string]: unknown };
const items = (v: unknown): Item[] => (Array.isArray(v) ? (v as Item[]).filter((x) => x && typeof x.id === "string") : []);
const label = (t: string, c = "#4d5a52") => <span style={{ font: MONO, letterSpacing: ".08em", color: c, textTransform: "uppercase" }}>{t}</span>;
const panel: CSSProperties = { background: "#fff", border: `2px solid ${INK}`, borderRadius: 12, boxShadow: `3px 3px 0 ${INK}`, padding: 14, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 };
const chip = (on: boolean, bg = "#fff"): CSSProperties => ({ cursor: "pointer", padding: "3px 9px", borderRadius: 999, border: `1.5px solid ${INK}`, background: on ? INK : bg, color: on ? "#fff" : INK, font: `700 11px ${SANS}` });
const field: CSSProperties = { width: "100%", boxSizing: "border-box", border: `1.5px solid ${INK}33`, borderRadius: 8, padding: "7px 9px", font: `500 13px/1.4 ${SANS}`, color: INK, background: "#fffdf7" };

/** A text field saved when it is left. */
function Note({ k, st, op, readOnly, placeholder, rows = 1, aria }: Pick<BoardProps, "st" | "op" | "readOnly"> & { k: string; placeholder: string; rows?: number; aria: string }) {
  const saved = str(st[k]);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return <textarea aria-label={aria} rows={rows} value={v} placeholder={placeholder} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={() => v !== saved && op({ key: k, op: "set", value: v.trim() || null })} style={{ ...field, resize: "vertical" }} />;
}

/** One sticky; removable unless read-only. */
function Sticky({ text, color, onRemove, children }: { text: string; color: string; onRemove?: () => void; children?: ReactNode }) {
  return (
    <div style={{ background: color, border: `1.5px solid ${INK}`, borderRadius: 4, padding: "5px 22px 5px 8px", font: `500 12.5px/1.35 ${SANS}`, color: INK, position: "relative", boxShadow: `1.5px 1.5px 0 ${INK}`, overflowWrap: "anywhere" }}>
      {text}
      {children}
      {onRemove ? (
        <button aria-label={`Remove “${text}”`} onClick={onRemove} style={{ position: "absolute", top: 2, right: 3, border: 0, background: "transparent", cursor: "pointer", font: `700 13px ${SANS}`, color: INK }}>
          ×
        </button>
      ) : null}
    </div>
  );
}

/** An input that adds a sticky on Enter or when it is left. */
function Adder({ onAdd, placeholder, aria }: { onAdd: (t: string) => void; placeholder: string; aria: string }) {
  const [v, setV] = useState("");
  const go = () => {
    const t = v.trim();
    if (t) onAdd(t);
    setV("");
  };
  return <input aria-label={aria} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={go} onKeyDown={(e) => e.key === "Enter" && go()} style={{ ...field, padding: "5px 8px", background: "#ffffffcc", borderStyle: "dashed" }} />;
}

// ---- apm-canvas -----------------------------------------------------------------------------------

type Zone = { id: string; label: string; hint?: string };
const zonesOf = (config: Record<string, unknown>): Zone[] => (Array.isArray(config.zones) ? (config.zones as [string, string, string?][]).map(([id, l, hint]) => ({ id, label: l, ...(hint ? { hint } : {}) })) : []);

/** A zone of the canvas: its label, the question it asks, its stickies and a field to add one. */
function ZoneBox({ z, st, op, readOnly, color, style, n, compact }: Pick<BoardProps, "st" | "op" | "readOnly"> & { z: Zone; color: string; style?: CSSProperties; n?: number; compact?: boolean }) {
  const k = `z:${z.id}`, list = items(st[k]);
  return (
    <section aria-label={z.label} style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0, padding: compact ? 8 : 10, borderRadius: 8, border: `1.5px solid ${INK}`, background: "#fff", ...style }}>
      <div style={{ display: "flex", gap: 6, alignItems: "baseline" }}>
        {n !== undefined ? <b style={{ font: `800 12px ${SANS}`, color: TEAL }}>{n}</b> : null}
        <b style={{ font: `800 13px ${SANS}`, color: INK }}>{z.label}</b>
        {list.length ? <span style={{ font: MONO, color: "#4d5a52" }}>{list.length}</span> : null}
      </div>
      {z.hint ? <span style={{ font: `500 11.5px/1.35 ${SANS}`, color: "#4d5a52" }}>{z.hint}</span> : null}
      {list.map((x) => (
        <Sticky key={x.id} text={str(x.text)} color={color} {...(readOnly ? {} : { onRemove: () => op({ key: k, op: "remove", id: x.id }) })} />
      ))}
      {!readOnly ? <Adder onAdd={(text) => op({ key: k, op: "push", value: { text } })} placeholder="+ add, Enter" aria={`Add to ${z.label}`} /> : null}
    </section>
  );
}

const YELLOW = "#ffe27a";
const BLUE = "#cfe3f5";
const ORANGE = "#ffc58a";
const RED = "#ffb4a8";
const GREEN = "#cfe8c4";

/** The whole product model: five semicircle bands, MVP at the centre. */
function OnionSvg({ zones, counts, on, pick }: { zones: Zone[]; counts: number[]; on: number; pick: (i: number) => void }) {
  const fills = ["#b8433f", "#3f6d84", "#7aa7d6", "#a5bb4a", "#8a6e9e"];
  const W = 420, cx = 210, cy = 210;
  return (
    <svg viewBox={`0 0 ${W} 225`} role="group" aria-label="Whole product model" style={{ width: "100%", maxWidth: 460 }}>
      {zones.map((_, i) => zones.length - 1 - i).map((i) => {
        const r = 46 + i * 38;
        return (
          <g key={i} onClick={() => pick(i)} style={{ cursor: "pointer" }}>
            <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z`} fill={fills[i % fills.length]} stroke={on === i ? INK : "#fff"} strokeWidth={on === i ? 3 : 1.5} />
          </g>
        );
      })}
      {zones.map((z, i) => (
        <text key={z.id} x={cx} y={i === 0 ? cy - 14 : cy - (46 + i * 38) + 22} textAnchor="middle" onClick={() => pick(i)} style={{ font: `700 ${i === 0 ? 12 : 13}px ${SANS}`, fill: "#fff", cursor: "pointer" }}>
          {z.label}
          {counts[i] ? ` · ${counts[i]}` : ""}
        </text>
      ))}
    </svg>
  );
}

/** The Golden Circle: Why at the centre, then How, then What. */
function GoldenSvg({ zones, counts, on, pick }: { zones: Zone[]; counts: number[]; on: number; pick: (i: number) => void }) {
  const fills = ["#f2a33a", "#f8cf8b", "#fde9c8"];
  return (
    <svg viewBox="0 0 260 260" role="group" aria-label="The Golden Circle" style={{ width: "100%", maxWidth: 280 }}>
      {[2, 1, 0].map((i) => (
        <circle key={i} cx={130} cy={130} r={42 + i * 40} fill={fills[i]} stroke={on === i ? INK : "#e8a24a"} strokeWidth={on === i ? 3 : 1.5} onClick={() => pick(i)} style={{ cursor: "pointer" }} />
      ))}
      {zones.map((z, i) => (
        <text key={z.id} x={130} y={i === 0 ? 135 : 130 + 42 + i * 40 - 16} textAnchor="middle" onClick={() => pick(i)} style={{ font: `800 15px ${SANS}`, fill: INK, cursor: "pointer" }}>
          {z.label}
          {counts[i] ? ` · ${counts[i]}` : ""}
        </text>
      ))}
    </svg>
  );
}

/** Prune the Product Tree: apples on the branches, raindrops at the roots. */
function TreeSvg({ counts }: { counts: number[] }) {
  const apples = Math.min(counts[0] ?? 0, 9), later = Math.min(counts[1] ?? 0, 9), drops = Math.min(counts[2] ?? 0, 9);
  const near = [[150, 92], [128, 108], [172, 106], [140, 124], [162, 124], [118, 88], [184, 90], [150, 70], [150, 112]];
  const far = [[70, 80], [232, 78], [92, 50], [208, 48], [60, 112], [242, 112], [118, 40], [184, 38], [150, 30]];
  return (
    <svg viewBox="0 0 300 260" role="img" aria-label={`Product tree: ${counts[0] ?? 0} near the trunk, ${counts[1] ?? 0} out on the branches, ${counts[2] ?? 0} at the roots`} style={{ width: "100%", maxWidth: 560 }}>
      <rect x="0" y="168" width="300" height="92" fill="#e9efe6" />
      <ellipse cx="150" cy="82" rx="122" ry="68" fill="#2f6b3f" />
      <ellipse cx="150" cy="82" rx="84" ry="46" fill="#3f8a50" />
      <path d="M140 140 L136 172 L164 172 L160 140 Z" fill="#6b4a2b" />
      {[-60, -30, 0, 30, 60].map((dx) => (
        <path key={dx} d={`M150 172 Q ${150 + dx / 2} 200 ${150 + dx} 240`} stroke="#8a9a90" strokeWidth="3" fill="none" />
      ))}
      {near.slice(0, apples).map(([x, y], i) => (
        <circle key={`n${i}`} cx={x} cy={y} r="7" fill="#d9483b" stroke="#fff" strokeWidth="1.5" />
      ))}
      {far.slice(0, later).map(([x, y], i) => (
        <circle key={`f${i}`} cx={x} cy={y} r="7" fill="#f08a3c" stroke="#fff" strokeWidth="1.5" />
      ))}
      {Array.from({ length: drops }, (_, i) => (
        <path key={`d${i}`} d={`M ${92 + i * 15} 226 q -5 7 0 11 q 5 -4 0 -11`} fill="#4a8fd1" />
      ))}
    </svg>
  );
}

export function ApmCanvasBoard({ config, st, op, readOnly }: BoardProps) {
  const layout = str(config.layout), zones = zonesOf(config);
  const fields = Array.isArray(config.fields) ? (config.fields as [string, string, string][]) : [];
  const [on, setOn] = useState(0);
  const props = { st, op, readOnly };
  const counts = zones.map((z) => items(st[`z:${z.id}`]).length);
  const fieldRow = fields.length ? (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(220px, 1fr))`, gap: 10 }}>
      {fields.map(([k, l, ph]) => (
        <label key={k} style={{ display: "grid", gap: 4 }}>
          {label(l, TEAL)}
          <Note k={`f:${k}`} {...props} placeholder={ph} aria={l} />
        </label>
      ))}
    </div>
  ) : null;
  const z = (i: number, color: string, style?: CSSProperties, n?: number) => (zones[i] ? <ZoneBox key={zones[i]!.id} z={zones[i]!} color={color} {...props} {...(style ? { style } : {})} {...(n !== undefined ? { n } : {})} /> : null);

  let body: ReactNode;
  if (layout === "map") {
    // The mind map: you (the role) in the middle, a branch per relationship, the people on it.
    const centre = str(config.centre) || "Product Manager";
    body = (
      <div style={{ display: "grid", gap: 12 }}>
        <svg viewBox="0 0 600 120" role="img" aria-label={`${centre}, connected to ${zones.map((x) => x.label).join(", ")}`} style={{ width: "100%" }}>
          {zones.map((x, i) => {
            const tx = 100 + i * (400 / Math.max(1, zones.length - 1));
            return (
              <g key={x.id}>
                <line x1="300" y1="30" x2={tx} y2="92" stroke={INK} strokeWidth="2.5" />
                <rect x={tx - 70} y="78" width="140" height="28" rx="6" fill="#fff" stroke={INK} strokeWidth="1.5" />
                <text x={tx} y="97" textAnchor="middle" style={{ font: `600 13px ${SANS}`, fill: INK }}>{x.label}</text>
              </g>
            );
          })}
          <rect x="215" y="8" width="170" height="44" rx="6" fill={TEAL} />
          <text x="300" y="36" textAnchor="middle" style={{ font: `700 14px ${SANS}`, fill: "#fff" }}>{centre}</text>
        </svg>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${zones.length}, minmax(0, 1fr))`, gap: 10 }}>{zones.map((_, i) => z(i, "#9fd3d0", { background: "#eef8f7" }))}</div>
      </div>
    );
  } else if (layout === "persona") {
    // The Persona Canvas: trends and worries on the left, hopes on the right, the need at the heart.
    body = (
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1.15fr) minmax(0,1fr)", gap: 10 }}>
        <div style={{ display: "grid", gap: 10, alignContent: "start" }}>{[0, 2, 4].map((i) => z(i, YELLOW))}</div>
        <div style={{ display: "grid", gap: 10, alignContent: "start", padding: 10, borderRadius: 10, background: "linear-gradient(180deg,#9ec5d8 0%,#cfe3ea 55%,#a9c79a 100%)", border: `1.5px solid ${INK}` }}>
          <div style={{ textAlign: "center", font: `800 28px ${SANS}`, color: "#c0392b" }} aria-hidden>
            ♥
          </div>
          {z(6, "#ffd1d1")}
          {fieldRow}
        </div>
        <div style={{ display: "grid", gap: 10, alignContent: "start" }}>{[1, 3, 5].map((i) => z(i, YELLOW))}</div>
      </div>
    );
  } else if (layout === "vpc") {
    // The Value Proposition Canvas: the value map (a square) beside the customer profile (a circle).
    body = (
      <div style={{ display: "grid", gap: 10 }}>
        {fieldRow}
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 40px minmax(0,1fr)", gap: 10, alignItems: "stretch" }}>
          <div style={{ border: `2px solid ${TEAL}`, background: "#e6f2f1", padding: 10, display: "grid", gap: 8 }}>
            {label("Solution · value map", TEAL)}
            {z(0, GREEN)}
            {z(1, GREEN)}
            {z(2, GREEN)}
          </div>
          <div aria-hidden style={{ display: "grid", placeItems: "center", font: `800 22px ${SANS}`, color: TEAL }}>
            ⇄
          </div>
          <div style={{ borderRadius: 28, background: TEAL, padding: 10, display: "grid", gap: 8 }}>
            {label("Customer · profile", "#fff")}
            {z(3, YELLOW)}
            {z(4, YELLOW)}
            {z(5, YELLOW)}
          </div>
        </div>
      </div>
    );
  } else if (layout === "bmc") {
    // The Business Model Canvas, numbered in the order the template fills it.
    const head: CSSProperties = { background: "#f3f8fa", borderColor: "#6aa7b8" };
    body = (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, minmax(0,1fr))", gridTemplateRows: "auto auto auto", gap: 6 }}>
        {z(7, BLUE, { ...head, gridColumn: "1 / span 2", gridRow: "1 / span 2" }, 8)}
        {z(6, BLUE, { ...head, gridColumn: "3 / span 2", gridRow: "1" }, 7)}
        {z(5, BLUE, { ...head, gridColumn: "3 / span 2", gridRow: "2" }, 6)}
        {z(1, YELLOW, { ...head, gridColumn: "5 / span 2", gridRow: "1 / span 2" }, 2)}
        {z(3, BLUE, { ...head, gridColumn: "7 / span 2", gridRow: "1" }, 4)}
        {z(2, BLUE, { ...head, gridColumn: "7 / span 2", gridRow: "2" }, 3)}
        {z(0, YELLOW, { ...head, gridColumn: "9 / span 2", gridRow: "1 / span 2" }, 1)}
        {z(8, GREEN, { ...head, gridColumn: "1 / span 5", gridRow: "3", background: "#f1f8ec" }, 9)}
        {z(4, GREEN, { ...head, gridColumn: "6 / span 5", gridRow: "3", background: "#f1f8ec" }, 5)}
      </div>
    );
  } else if (layout === "cover") {
    // The cover story: a magazine cover sketched in boxes.
    const sketch: CSSProperties = { borderStyle: "dashed", borderWidth: 2, background: "#fffdf7" };
    body = (
      <div style={{ display: "grid", gap: 10 }}>
        {fieldRow}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 10 }}>
          {z(0, YELLOW, { ...sketch, gridRow: "span 2" })}
          {z(1, BLUE, sketch)}
          {z(2, "#fde2f0", { ...sketch, borderRadius: 40 })}
          {z(3, YELLOW, sketch)}
          {z(4, BLUE, sketch)}
          {z(5, "#eee", sketch)}
          {z(6, GREEN, sketch)}
        </div>
      </div>
    );
  } else if (layout === "golden" || layout === "onion") {
    // A picture to choose the layer, and the layers' stickies beside it.
    const colors = layout === "golden" ? ["#f8c06a", "#fbdcae", "#fff1dc"] : ["#f5b3ae", "#b9cfdb", "#cfe0f3", "#e1eab8", "#ded2e8"];
    body = (
      <div style={{ display: "grid", gap: 10 }}>
        {fieldRow}
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 14, alignItems: "start" }}>
          <div style={{ display: "grid", justifyItems: "center", gap: 6 }}>
            {layout === "golden" ? <GoldenSvg zones={zones} counts={counts} on={on} pick={setOn} /> : <OnionSvg zones={zones} counts={counts} on={on} pick={setOn} />}
            <span style={{ font: `500 12px ${SANS}`, color: "#4d5a52" }}>Click a layer to work on it, or add to any layer on the right.</span>
          </div>
          <div style={{ display: "grid", gap: 8 }}>{zones.map((_, i) => z(i, colors[i % colors.length]!, on === i ? { boxShadow: `3px 3px 0 ${INK}`, borderWidth: 2.5 } : { opacity: 0.92 }))}</div>
        </div>
      </div>
    );
  } else if (layout === "tree") {
    body = (
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", gap: 14, alignItems: "center" }}>
        <TreeSvg counts={counts} />
        <div style={{ display: "grid", gap: 8 }}>
          {z(0, "#ffcdc6")}
          {z(1, "#ffe0c4")}
          {z(2, "#d4e6f8")}
        </div>
      </div>
    );
  } else {
    body = (
      <div style={{ display: "grid", gap: 10 }}>
        {fieldRow}
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(zones.length, 4)}, minmax(0,1fr))`, gap: 10 }}>{zones.map((_, i) => z(i, YELLOW))}</div>
      </div>
    );
  }
  const credit = str(config.credit);
  return (
    <div style={{ ...panel, gap: 12 }}>
      {str(config.prompt) ? <div style={{ background: "#ffd37a", border: `2px solid ${INK}`, borderRadius: 8, padding: "8px 12px", font: `700 13px/1.4 ${SANS}`, color: INK }}>{str(config.prompt)}</div> : null}
      {body}
      {credit ? <p style={{ margin: 0, font: `500 11px/1.4 ${SANS}`, color: "#4d5a52" }}>{credit}</p> : null}
    </div>
  );
}

// ---- apm-sort --------------------------------------------------------------------------------------

/** Cards sorted into columns: the template's own cards, and the group's. */
export function ApmSortBoard({ config, st, op, readOnly }: BoardProps) {
  const cols = Array.isArray(config.cols) ? (config.cols as string[]) : [];
  const preset = Array.isArray(config.items) ? (config.items as string[]).map((text, i) => ({ id: `p${i}`, text })) : [];
  const tones = Array.isArray(config.tones) ? (config.tones as [string, string][]) : [];
  const clusters = config.clusters === true, rank = config.rank === true;
  const axis = Array.isArray(config.axis) ? (config.axis as [string, string]) : undefined;
  const changeCol = typeof config.changeCol === "number" ? config.changeCol : -1;
  const own = items(st.own);
  const all: Item[] = [...preset, ...own];
  const [tone, setTone] = useState(0);
  const at = (id: string): number | null => (typeof st[`at:${id}`] === "number" ? (st[`at:${id}`] as number) : null);
  const ord = (id: string) => (typeof st[`o:${id}`] === "number" ? (st[`o:${id}`] as number) : 0);
  const colorOf = (x: Item) => (tones.length ? tones[typeof x.tone === "number" ? x.tone : 0]?.[1] ?? YELLOW : x.id.startsWith("p") ? "#a9dcd6" : YELLOW);
  const place = (x: Item, c: number | null) => {
    op({ key: `at:${x.id}`, op: "set", value: c });
    if (c !== null) op({ key: `o:${x.id}`, op: "set", value: Date.now() });
  };
  const move = (list: Item[], i: number, d: number) => {
    const a = list[i], b = list[i + d];
    if (!a || !b) return;
    const oa = ord(a.id), ob = ord(b.id);
    op({ key: `o:${a.id}`, op: "set", value: ob === oa ? ob + d : ob });
    op({ key: `o:${b.id}`, op: "set", value: oa });
  };
  const pool = all.filter((x) => at(x.id) === null);
  const colName = (i: number) => (clusters ? str(st[`cn:${i}`]) || cols[i] || `Cluster ${i + 1}` : cols[i] ?? "");
  const placeChips = (x: Item) =>
    readOnly ? null : (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 5 }}>
        {cols.map((_, c) => (
          <button key={c} style={chip(false)} onClick={() => place(x, c)} aria-label={`Move “${x.text}” to ${colName(c)}`}>
            → {colName(c)}
          </button>
        ))}
      </div>
    );
  return (
    <div style={{ ...panel, gap: 12 }}>
      {str(config.prompt) ? <div style={{ background: "#ffd37a", border: `2px solid ${INK}`, borderRadius: 8, padding: "8px 12px", font: `700 13px/1.4 ${SANS}`, color: INK }}>{str(config.prompt)}</div> : null}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(200px, 0.8fr) minmax(0, 3fr)", gap: 12, alignItems: "start" }}>
        <section aria-label="Cards to place" style={{ display: "grid", gap: 7, padding: 10, borderRadius: 10, background: "#f4f1ea", border: `1.5px dashed ${INK}66` }}>
          {label(str(config.poolLabel) || "To place", TEAL)}
          {pool.map((x) => (
            <Sticky key={x.id} text={str(x.text)} color={colorOf(x)} {...(!readOnly && !x.id.startsWith("p") ? { onRemove: () => op({ key: "own", op: "remove", id: x.id }) } : {})}>
              {placeChips(x)}
            </Sticky>
          ))}
          {!pool.length ? <span style={{ font: `500 12px ${SANS}`, color: "#4d5a52" }}>{all.length ? "Every card is placed." : "Add your cards here, then move each one to a column."}</span> : null}
          {!readOnly && config.add !== false ? (
            <>
              {tones.length ? (
                <div role="radiogroup" aria-label="Kind of note" style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {tones.map(([n, c], i) => (
                    <button key={n} role="radio" aria-checked={tone === i} style={{ ...chip(tone === i, c), color: tone === i ? "#fff" : INK }} onClick={() => setTone(i)}>
                      {n}
                    </button>
                  ))}
                </div>
              ) : null}
              <Adder onAdd={(text) => op({ key: "own", op: "push", value: { text, ...(tones.length ? { tone } : {}) } })} placeholder={str(config.add) || "+ add a card, Enter"} aria="Add a card" />
            </>
          ) : null}
        </section>
        <div style={{ display: "grid", gridTemplateColumns: axis ? "28px minmax(0,1fr)" : "minmax(0,1fr)", gap: 8 }}>
          {axis ? (
            <div aria-hidden style={{ display: "grid", gridTemplateRows: "auto 1fr auto", justifyItems: "center", font: `700 11px ${SANS}`, color: INK, paddingTop: 34 }}>
              <span>{axis[1]}</span>
              <span style={{ width: 3, background: "#e8a33a", borderRadius: 2, margin: "4px 0" }} />
              <span>{axis[0]}</span>
            </div>
          ) : null}
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols.length}, minmax(0,1fr))`, gap: 0, border: `1.5px solid ${INK}`, borderRadius: 8, overflow: "hidden" }}>
            {cols.map((_, c) => {
              const list = all.filter((x) => at(x.id) === c).sort((a, b) => ord(a.id) - ord(b.id));
              return (
                <section key={c} aria-label={colName(c)} style={{ borderLeft: c ? `1.5px solid ${INK}` : 0, minHeight: 260, display: "flex", flexDirection: "column" }}>
                  <div style={{ background: TEAL, color: "#fff", padding: "7px 8px", font: `700 13px ${SANS}`, textAlign: "center" }}>
                    {clusters && !readOnly ? <ClusterName k={`cn:${c}`} st={st} op={op} fallback={cols[c] ?? ""} /> : colName(c)}
                  </div>
                  <div style={{ display: "grid", gap: 6, padding: 8, alignContent: "start" }}>
                    {list.map((x, i) => (
                      <Sticky key={x.id} text={str(x.text)} color={colorOf(x)} {...(readOnly ? {} : { onRemove: () => place(x, null) })}>
                        {rank && !readOnly ? (
                          <span style={{ display: "inline-flex", gap: 2, marginLeft: 6 }}>
                            <button aria-label={`Value of “${x.text}” higher`} disabled={!i} onClick={() => move(list, i, -1)} style={{ ...chip(false), padding: "0 5px" }}>↑</button>
                            <button aria-label={`Value of “${x.text}” lower`} disabled={i === list.length - 1} onClick={() => move(list, i, 1)} style={{ ...chip(false), padding: "0 5px" }}>↓</button>
                          </span>
                        ) : null}
                        {c === changeCol ? (
                          <div style={{ marginTop: 6 }}>
                            <Note k={`chg:${x.id}`} st={st} op={op} readOnly={readOnly} placeholder={str(config.changeLabel) || "Proposed changes"} aria={`Proposed changes to “${x.text}”`} rows={2} />
                          </div>
                        ) : null}
                      </Sticky>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClusterName({ k, st, op, fallback }: Pick<BoardProps, "st" | "op"> & { k: string; fallback: string }) {
  const saved = str(st[k]);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return <input aria-label="Cluster name" value={v} placeholder={fallback} onChange={(e) => setV(e.target.value)} onBlur={() => v !== saved && op({ key: k, op: "set", value: v.trim() || null })} style={{ width: "100%", boxSizing: "border-box", background: "transparent", border: 0, borderBottom: "1.5px dashed #ffffff88", color: "#fff", font: `700 13px ${SANS}`, textAlign: "center" }} />;
}

// ---- apm-rhythm ------------------------------------------------------------------------------------

const LEVELS = ["High demand", "Medium demand", "Low demand"];

/** The market rhythms chart: each market's demand per quarter as a line, and when to release. */
export function ApmRhythmBoard({ config, st, op, readOnly }: BoardProps) {
  const lines = Array.isArray(config.lines) ? (config.lines as [string, string][]) : [];
  const qs = Array.isArray(config.quarters) ? (config.quarters as string[]) : ["Q1", "Q2", "Q3", "Q4"];
  const [on, setOn] = useState(0);
  const lv = (l: number, q: number): number | null => (typeof st[`lv:${l}:${q}`] === "number" ? (st[`lv:${l}:${q}`] as number) : null);
  const W = 640, H = 300, L = 110, T = 16, cw = (W - L - 10) / qs.length, rh = (H - T - 34) / LEVELS.length;
  const px = (q: number) => L + cw * q + cw / 2, py = (r: number) => T + rh * r + rh / 2;
  const set = (q: number, r: number) => !readOnly && op({ key: `lv:${on}:${q}`, op: "set", value: lv(on, q) === r ? null : r });
  return (
    <div style={{ ...panel, gap: 12 }}>
      {str(config.prompt) ? <div style={{ background: "#ffd37a", border: `2px solid ${INK}`, borderRadius: 8, padding: "8px 12px", font: `700 13px/1.4 ${SANS}`, color: INK }}>{str(config.prompt)}</div> : null}
      <div role="radiogroup" aria-label="Line to plot" style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
        {label("Plotting", TEAL)}
        {lines.map(([n, c], i) => (
          <button key={n} role="radio" aria-checked={on === i} onClick={() => setOn(i)} style={{ ...chip(on === i), display: "inline-flex", gap: 6, alignItems: "center" }}>
            <span style={{ width: 10, height: 10, borderRadius: i === lines.length - 1 ? 0 : 999, background: c, border: "1px solid #fff" }} /> {n}
          </button>
        ))}
        <span style={{ font: `500 12px ${SANS}`, color: "#4d5a52" }}>Click the chart: one point per quarter.</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Market rhythms chart" style={{ width: "100%", background: "#fff" }}>
        {qs.map((q, i) => (
          <rect key={q} x={L + cw * i} y={T} width={cw} height={rh * 3} fill={["#e9edf7", "#dfe5f4", "#d5ddf1", "#cbd5ee"][i % 4]} />
        ))}
        {LEVELS.map((n, r) => (
          <g key={n}>
            <line x1={L} x2={W - 10} y1={T + rh * (r + 1)} y2={T + rh * (r + 1)} stroke="#9fb0d4" strokeWidth="1" />
            <text x={L - 8} y={py(r) + 4} textAnchor="end" style={{ font: `700 11px ${SANS}`, fill: INK }}>{n}</text>
          </g>
        ))}
        {qs.map((q, i) => (
          <g key={q}>
            <rect x={L + cw * i} y={T + rh * 3} width={cw} height={22} fill="#2c64b5" />
            <text x={px(i)} y={T + rh * 3 + 15} textAnchor="middle" style={{ font: `700 12px ${SANS}`, fill: "#fff" }}>{q}</text>
            {LEVELS.map((n, r) => (
              <rect key={n} x={L + cw * i} y={T + rh * r} width={cw} height={rh} fill="transparent" style={{ cursor: readOnly ? "default" : "pointer" }} onClick={() => set(i, r)}>
                <title>{`${lines[on]?.[0] ?? ""}: ${q}, ${n}`}</title>
              </rect>
            ))}
          </g>
        ))}
        {lines.map(([n, c], l) => {
          const pts = qs.map((_, q) => [q, lv(l, q)] as const).filter((p): p is readonly [number, number] => p[1] !== null);
          const last = l === lines.length - 1;
          return (
            <g key={n} style={{ pointerEvents: "none" }} opacity={on === l ? 1 : 0.75}>
              {!last && pts.length > 1 ? <polyline points={pts.map(([q, r]) => `${px(q)},${py(r) + (l - 1) * 6}`).join(" ")} fill="none" stroke={c} strokeWidth="3" /> : null}
              {pts.map(([q, r]) =>
                last ? (
                  <path key={q} d={`M ${px(q)} ${py(r) - 11} l 10 18 l -20 0 Z`} fill={c} stroke="#fff" strokeWidth="1.5" />
                ) : (
                  <circle key={q} cx={px(q)} cy={py(r) + (l - 1) * 6} r="7" fill={c} stroke="#fff" strokeWidth="1.5" />
                ),
              )}
            </g>
          );
        })}
      </svg>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${qs.length}, minmax(0,1fr))`, gap: 8 }}>
        {qs.map((q, i) => (
          <label key={q} style={{ display: "grid", gap: 4 }}>
            {label(`${q} · rhythms`)}
            <Note k={`why:${i}`} st={st} op={op} readOnly={readOnly} placeholder="Holiday shopping, flu season…" aria={`${q}: rhythms that may impact each market`} rows={2} />
          </label>
        ))}
      </div>
      <label style={{ display: "grid", gap: 4 }}>
        {label(str(config.decide) || "Key times to release the new hardware", TEAL)}
        <Note k="release" st={st} op={op} readOnly={readOnly} placeholder="When, and why it minimizes disruptions to Customers" aria={str(config.decide) || "Key times to release the new hardware"} rows={2} />
      </label>
    </div>
  );
}

export const APM_KINDS = new Set(["apm-canvas", "apm-sort", "apm-rhythm"]);

export function ApmBoard(props: BoardProps & { kind: string }) {
  if (props.kind === "apm-sort") return <ApmSortBoard {...props} />;
  if (props.kind === "apm-rhythm") return <ApmRhythmBoard {...props} />;
  return <ApmCanvasBoard {...props} />;
}
