"use client";
// RTE lesson 5, "Which flow accelerators address what kind of problems?": a tray of tokens
// (one flow metric, any accelerators) picked up or dragged onto the example problems. Model: studio-model.ts (accel).
import { useState } from "react";
import type React from "react";

export function AccelBoardView({ v }: { v: any }) {
  const a = v.acc, mono = "600 11px 'JetBrains Mono'", sans = "'Helvetica Neue',Helvetica,Arial";
  const [over, setOver] = useState<number | null>(null);
  const drag = (tok: string) => (e: React.DragEvent) => { e.dataTransfer.setData("text/plain", tok); e.dataTransfer.effectAllowed = "copy"; };
  const pill = (on: boolean, bg: string): React.CSSProperties => ({ cursor: "grab", display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 11px", borderRadius: 99, border: "2px solid #0d1815", background: bg, font: `700 13px ${sans}`, boxShadow: on ? "0 0 0 3px #0d1815, 3px 3px 0 #0d1815" : "2px 2px 0 #0d1815", transform: on ? "translateY(-2px)" : "none" });
  const cnt = (n: number) => (n ? <span style={{ font: "700 10px 'JetBrains Mono'", background: "#0d1815", color: "#fff", borderRadius: 99, padding: "1px 6px" }}>×{n}</span> : null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ position: "sticky", top: 0, zIndex: 2, border: "2px solid #0d1815", borderRadius: 12, background: "#fffaf0", boxShadow: "4px 4px 0 #0d1815", padding: "12px 14px", display: "grid", gap: 10 }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span style={{ font: mono, letterSpacing: ".08em", color: "#4d5a52", flex: "1 1 260px" }}>{a.hint.toUpperCase()}</span>
          <span style={{ padding: "5px 12px", borderRadius: 99, border: "2px solid #0d1815", background: "#cfe8d4", font: `700 12px ${sans}` }}>{a.tally}</span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <b style={{ font: mono, letterSpacing: ".08em", width: 150 }}>FLOW METRIC · ONE</b>
          {a.mets.map((m: any) => (<button key={m.tok} draggable onDragStart={drag(m.tok)} onClick={m.go} aria-pressed={m.on} title={m.full} style={pill(m.on, m.c)}>{m.label}{cnt(m.uses)}</button>))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <b style={{ font: mono, letterSpacing: ".08em", width: 150 }}>ACCELERATORS · ANY</b>
          {a.accs.map((x: any) => (<button key={x.tok} draggable onDragStart={drag(x.tok)} onClick={x.go} aria-pressed={x.on} title={x.full} style={pill(x.on, "#fff")}><span style={{ width: 20, height: 20, borderRadius: 99, background: "#0d1815", color: "#ffb627", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "800 11px Syne" }}>{x.n}</span>{x.label}{cnt(x.uses)}</button>))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,320px),1fr))", gap: 12 }}>
        {a.rows.map((r: any) => (
          <div key={r.n} data-prob={r.n} role={a.armed ? "button" : undefined} tabIndex={a.armed ? 0 : -1} onClick={r.hit} onKeyDown={(e) => (e.key === "Enter" ? r.hit() : undefined)}
            onDragOver={(e) => (e.preventDefault(), setOver(r.n))} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); setOver(null); r.take(e.dataTransfer.getData("text/plain")); }}
            style={{ cursor: a.armed ? "copy" : "default", border: `2px ${over === r.n || a.armed ? "dashed" : "solid"} #0d1815`, borderRadius: 12, background: r.done ? "#fff3d0" : over === r.n ? "#eef6f7" : "#fff", boxShadow: "3px 3px 0 #0d1815", padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10, outline: over === r.n ? "3px solid #ffb627" : "none" }}>
            <div style={{ display: "flex", gap: 10 }}>
              <span style={{ flex: "0 0 28px", height: 28, borderRadius: 99, background: r.done ? "#1c9c7c" : "#ffb627", color: r.done ? "#fff" : "#0d1815", border: "2px solid #0d1815", font: "800 13px Syne", display: "flex", alignItems: "center", justifyContent: "center" }}>{r.done ? "✓" : r.n}</span>
              <span style={{ font: `500 14px/1.45 ${sans}` }}>{r.t}</span>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", minHeight: 30, borderTop: "1.5px dashed #0d181833", paddingTop: 8 }}>
              {r.met ? (<button onClick={(e) => (e.stopPropagation(), r.met.drop())} title="Remove" style={{ cursor: "pointer", padding: "4px 10px", borderRadius: 6, border: "2px solid #0d1815", background: r.met.c, font: `800 12px ${sans}` }}>📏 {r.met.label} ✕</button>) : <span style={{ font: mono, color: "#8a948e", border: "1.5px dashed #8a948e", borderRadius: 6, padding: "4px 8px" }}>metric</span>}
              {r.toks.map((t: any) => (<button key={t.n} onClick={(e) => (e.stopPropagation(), t.drop())} title={`${t.full} · click to remove`} style={{ cursor: "pointer", display: "inline-flex", gap: 5, alignItems: "center", padding: "3px 9px 3px 3px", borderRadius: 99, border: "1.5px solid #0d1815", background: "#fffaf0", font: `700 12px ${sans}` }}><span style={{ width: 18, height: 18, borderRadius: 99, background: "#0d1815", color: "#ffb627", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "800 10px Syne" }}>{t.n}</span>{t.label}</button>))}
              {!r.toks.length ? <span style={{ font: mono, color: "#8a948e", border: "1.5px dashed #8a948e", borderRadius: 99, padding: "4px 8px" }}>accelerators</span> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
