"use client";
// RTE class boards drawn by hand (the generated studio-views files stay as designed):
// - Identify RTE connections: the clean Big Picture, a line from the RTE to whatever you click, and the
//   connection's description written on the picture where the line ends.
// - The ART can't run without trust: pins with the activity's name on the clean Big Picture, quick chips
//   for the SAFe events that build trust, and the chosen activity's RTE actions.
// - The RTE and ART group dynamics: Tuckman's stages as a growth curve over the class grid.
import { Fragment, useEffect, useRef } from "react";

const MONO = "600 11px 'JetBrains Mono'";
const SANS = "'Helvetica Neue',Helvetica,Arial";
const label = (t: string) => <span style={{ font: MONO, letterSpacing: ".08em", color: "#4d5a52" }}>{t}</span>;

function Sample({ t, w = 34 }: { t: { col: string; dash: string; cap: string }; w?: number }) {
  return (
    <svg width={w} height="12" viewBox={`0 0 ${w} 12`} style={{ flex: "none" }} aria-hidden="true">
      <line x1="2" y1="6" x2={w - 2} y2="6" stroke={t.col} strokeWidth="4" strokeDasharray={t.dash === "none" ? undefined : t.dash.split(" ").map((n) => +n / 2.5).join(" ")} strokeLinecap={t.cap as "round" | "butt"} />
    </svg>
  );
}

/** The description of one connection, on the picture: a tag to read, a box to type in while editing. */
function ConnLabel({ c }: { c: any }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (c.editing) ref.current?.focus();
  }, [c.editing]);
  const side: React.CSSProperties = c.right ? { left: 26 } : { right: 26 };
  return (
    <div data-conn-label style={{ position: "absolute", left: c.l, top: c.t, width: 0, height: 0, zIndex: c.editing ? 3 : 2 }} onClick={(e) => e.stopPropagation()}>
      <div style={{ position: "absolute", top: -14, ...side, width: "max-content", maxWidth: 230, lineHeight: 1.3 }}>
        {c.example ? (
          <div title={c.full} style={{ background: "#fff", border: `2px solid ${c.col}`, borderLeftWidth: 6, borderRadius: 6, padding: "4px 9px", font: `800 14px/1.3 ${SANS}`, color: "#0d1815", boxShadow: "2px 2px 0 #0d181855", cursor: "help" }}>
            <span style={{ font: "800 11px Syne", color: c.col, marginRight: 6 }}>{c.n}</span>
            {c.note}
          </div>
        ) : c.editing ? (
          <textarea
            ref={ref}
            defaultValue={c.note}
            rows={2}
            placeholder="One word for this connection (e.g. Communicates). Enter to save"
            aria-label={`Description of connection ${c.n}`}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.blur();
              }
              if (e.key === "Escape") c.done(c.note);
            }}
            onBlur={(e) => c.done(e.currentTarget.value.trim())}
            style={{ all: "unset", boxSizing: "border-box", width: 230, background: "#fff", border: `2.5px solid ${c.col}`, borderRadius: 8, padding: "6px 8px", font: `600 13px/1.3 ${SANS}`, color: "#0d1815", boxShadow: "3px 3px 0 #0d1815", whiteSpace: "pre-wrap" }}
          />
        ) : (
          <button
            onClick={c.edit}
            title="Edit the description"
            style={{ all: "unset", cursor: "text", display: "block", background: c.note ? "#fff" : "#fffaf0", border: `2px solid ${c.col}`, borderLeftWidth: 6, borderRadius: 6, padding: "4px 8px", font: `600 12.5px/1.3 ${SANS}`, color: c.note ? "#0d1815" : "#4d5a52", fontStyle: c.note ? "normal" : "italic", boxShadow: "2px 2px 0 #0d181855" }}
          >
            {c.note || "+ add a description"}
          </button>
        )}
      </div>
    </div>
  );
}

export function ConnectBoardView({ v }: { v: any }) {
  const cn = v.conn;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {label("1 · PICK A TYPE")}
        {(v.ctypes || []).map((t: any, i: number) => (
          <button key={i} onClick={t.go} style={{ cursor: "pointer", display: "flex", gap: 8, alignItems: "center", padding: "7px 12px", borderRadius: 10, border: "2px solid #0d1815", background: t.bg, font: `700 13px ${SANS}`, boxShadow: t.sh }}>
            <span style={{ width: 12, height: 12, borderRadius: 99, background: t.col, border: "1.5px solid #0d1815" }} />
            {t.label}
            <Sample t={t} w={28} />
          </button>
        ))}
      </div>
      {cn.desc ? (
        <div style={{ display: "flex", gap: 10, alignItems: "center", border: "2px solid #0d1815", borderRadius: 8, background: "#fffaf0", padding: "8px 12px", font: `500 14px/1.4 ${SANS}` }}>
          <Sample t={cn.sel} w={40} />
          <span>The RTE {cn.desc.charAt(0).toLowerCase() + cn.desc.slice(1)}</span>
        </div>
      ) : null}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {label("2 · CLICK ANYTHING ON THE BIG PICTURE · A LINE RUNS FROM THE RTE · WRITE WHAT CONNECTS THEM")}
        <button onClick={cn.toggleEx} style={{ cursor: "pointer", marginLeft: "auto", padding: "4px 12px", borderRadius: 8, border: "1.5px solid #0d1815", background: cn.showEx ? "#ffd37a" : "#fff", font: `700 12px ${SANS}` }}>
          {cn.showEx ? "Hide the examples" : "Show the examples"}
        </button>
        {cn.showEx ? (
          <button onClick={cn.useEx} title="Copy the four examples into your connections, to edit or remove" style={{ cursor: "pointer", padding: "4px 12px", borderRadius: 8, border: "1.5px solid #0d1815", background: "#fff", font: `700 12px ${SANS}` }}>
            Start from the examples
          </button>
        ) : null}
      </div>
      <div onClick={cn.click} style={{ position: "relative", border: "2px solid #0d1815", borderRadius: 8, cursor: "crosshair", background: "#fff", lineHeight: 0 }}>
        <img src="/courses/rte/big-picture.png" alt="SAFe Big Picture" draggable={false} style={{ width: "100%", display: "block", userSelect: "none", borderRadius: 6 }} />
        <svg viewBox="0 0 1368 850" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
          <rect width="1368" height="850" fill="#fffaf0" opacity=".25" />
          <defs>
            <marker id="conn-io2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="#e29a00" stroke="#0d1815" strokeWidth="1" />
            </marker>
          </defs>
          {(cn.exLines || []).map((c: any) => (
            <g key={"ex" + c.n} opacity=".9">
              <path d={c.d} fill="none" stroke="#fff" strokeWidth="10" strokeLinejoin="round" />
              <path d={c.d} fill="none" stroke={c.col} strokeWidth="5" strokeLinejoin="round" strokeDasharray={c.dash} strokeLinecap={c.cap} markerStart={c.io ? "url(#conn-io2)" : undefined} />
              <path d={`M${c.x} ${c.y} m-14 -14 h28 v28 h-28 z`} fill="#fff" stroke={c.col} strokeWidth="4" />
              <text x={c.x} y={c.y + 7} textAnchor="middle" fontSize="19" fontWeight="800" fill={c.col} fontFamily="Syne">{c.n}</text>
            </g>
          ))}
          {(cn.lines || []).map((c: any, i: number) => (
            <g key={i}>
              <path d={c.d} fill="none" stroke="#fff" strokeWidth="10" strokeLinejoin="round" />
              <path d={c.d} fill="none" stroke={c.col} strokeWidth="5" strokeLinejoin="round" strokeDasharray={c.dash} strokeLinecap={c.cap} markerStart={c.io ? "url(#conn-io2)" : undefined} />
              <circle cx={c.x} cy={c.y} r="17" fill={c.col} stroke="#0d1815" strokeWidth="3.5" />
              <text x={c.x} y={c.y + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" fontFamily="Syne">{c.n}</text>
            </g>
          ))}
          <circle cx="667" cy="312" r="34" fill="none" stroke="#0d1815" strokeWidth="4.5" strokeDasharray="8 7" />
        </svg>
        {(cn.exLabels || []).map((c: any) => (
          <ConnLabel key={c.id} c={c} />
        ))}
        {(cn.labels || []).map((c: any) => (
          <ConnLabel key={c.id} c={c} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        {(cn.legend || []).map((t: any, i: number) => (
          <span key={i} style={{ display: "flex", gap: 6, alignItems: "center", font: `600 12px ${SANS}`, color: "#4d5a52" }}>
            <Sample t={t} w={40} />
            {t.label}
          </span>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {label(`3 · SAY WHY IT MATTERS (${cn.count} CONNECTIONS)`)}
          <button onClick={cn.clear} style={{ cursor: "pointer", marginLeft: "auto", padding: "4px 12px", borderRadius: 8, border: "1.5px solid #0d1815", background: "#fff", font: `700 12px ${SANS}` }}>Undo last</button>
        </div>
        {(cn.items || []).map((c: any) => (
          <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "center", border: "2px solid #0d1815", borderRadius: 8, background: "#fffaf0", padding: "8px 10px", flexWrap: "wrap" }}>
            <span style={{ flex: "none", width: 26, height: 26, borderRadius: 99, background: c.col, border: "2px solid #0d1815", color: "#fff", font: "800 13px Syne", display: "flex", alignItems: "center", justifyContent: "center" }}>{c.n}</span>
            <button onClick={c.cycle} title="Change the type" style={{ all: "unset", cursor: "pointer", flex: "none", display: "flex", gap: 8, alignItems: "center", font: `700 13px ${SANS}`, minWidth: 170 }}>
              <Sample t={c} />
              {c.type} <span style={{ color: "#4d5a52", fontSize: 11 }}>▾</span>
            </button>
            <input key={c.id + "|" + c.note} onBlur={c.save} defaultValue={c.note} placeholder="What connects the RTE and this?" style={{ all: "unset", flex: "1 1 220px", minWidth: 0, borderBottom: "1.5px dashed #0d181888", padding: "3px 2px", font: `500 14px ${SANS}` }} />
            <button onClick={c.del} aria-label="Remove this connection" style={{ cursor: "pointer", flex: "none", width: 26, height: 26, borderRadius: 99, border: "1.5px solid #0d1815", background: "#fff", font: `700 14px ${SANS}` }}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrustBoardView({ v }: { v: any }) {
  const tr = v.trust;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        {label("1 · WHICH SAFe EVENTS AND ACTIVITIES BUILD TRUST? TAP ONE, OR CLICK ANYWHERE ON THE BIG PICTURE")}
        {(tr.quick || []).map((q: any) => (
          <button key={q.t} onClick={q.go} disabled={q.on} style={{ cursor: q.on ? "default" : "pointer", padding: "4px 11px", borderRadius: 99, border: "1.5px solid #0d1815", background: q.on ? "#cfe8d4" : "#fffaf0", font: `600 12.5px ${SANS}`, opacity: q.on ? 0.75 : 1 }}>
            {q.on ? "✓ " : "+ "}
            {q.t}
          </button>
        ))}
      </div>
      <div onClick={tr.click} style={{ position: "relative", border: "2px solid #0d1815", borderRadius: 8, cursor: "crosshair", background: "#fff", lineHeight: 0, boxShadow: "3px 3px 0 #0d1815" }}>
        <img src="/courses/rte/big-picture.png" alt="SAFe Big Picture" draggable={false} style={{ width: "100%", display: "block", userSelect: "none", borderRadius: 6 }} />
        {(tr.pins || []).map((p: any) => (
          <Fragment key={p.n}>
            <span style={{ position: "absolute", left: p.x, top: p.y, transform: "translate(-50%,-50%)", width: 30, height: 30, borderRadius: 99, background: p.bg, border: "3px solid #0d1815", color: "#0d1815", font: "800 14px/24px Syne", textAlign: "center", boxShadow: "0 0 0 4px #ffffffcc", pointerEvents: "none" }}>{p.n}</span>
            {p.label ? (
              <span style={{ position: "absolute", left: p.x, top: p.y, transform: p.n % 2 ? "translate(-50%,calc(-100% - 20px))" : "translate(-50%,20px)", background: p.bg, border: "2px solid #0d1815", borderRadius: 6, padding: "3px 8px", font: `700 12.5px/1.25 ${SANS}`, color: "#0d1815", whiteSpace: "nowrap", pointerEvents: "none", boxShadow: "2px 2px 0 #0d1815" }}>{p.label}</span>
            ) : null}
          </Fragment>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {label(`2 · NOTE WHY EACH ONE BUILDS TRUST (${tr.count}) · TAP ★ TO CHOOSE ONE FOR STEP 3`)}
          <button onClick={tr.undo} style={{ cursor: "pointer", marginLeft: "auto", padding: "4px 12px", borderRadius: 8, border: "1.5px solid #0d1815", background: "#fff", font: `700 12px ${SANS}` }}>Undo last</button>
        </div>
        {(tr.items || []).map((p: any) => (
          <div key={p.n} style={{ display: "flex", gap: 10, alignItems: "center", border: "2px solid #0d1815", borderRadius: 8, background: p.rowBg, padding: "8px 10px", flexWrap: "wrap" }}>
            <span style={{ flex: "none", width: 26, height: 26, borderRadius: 99, background: p.bg, border: "2px solid #0d1815", font: "800 13px Syne", display: "flex", alignItems: "center", justifyContent: "center" }}>{p.n}</span>
            <input key={p.lk} defaultValue={p.label} onBlur={p.saveLabel} placeholder="Event or activity (e.g. PI Planning)" style={{ all: "unset", flex: "0 1 220px", minWidth: 140, font: `700 14px ${SANS}`, borderBottom: "1.5px dashed #0d181888", padding: "3px 2px" }} />
            <input key={p.wk} defaultValue={p.why} onBlur={p.saveWhy} placeholder="Why would it help establish trust?" style={{ all: "unset", flex: 1, minWidth: 180, font: `500 14px ${SANS}`, borderBottom: "1.5px dashed #0d181888", padding: "3px 2px" }} />
            <button onClick={p.pick} aria-label="Choose for step 3" style={{ cursor: "pointer", width: 32, height: 32, borderRadius: 99, border: "2px solid #0d1815", background: p.starBg, font: `800 15px ${SANS}` }}>★</button>
          </div>
        ))}
      </div>
      {tr.hasPick ? (
        <div style={{ border: "2px solid #0d1815", borderRadius: 10, background: "#fffaf0", boxShadow: "4px 4px 0 #0d1815", overflow: "hidden" }}>
          <div style={{ background: "#ffd37a", borderBottom: "2px solid #0d1815", padding: "10px 16px", font: "800 16px Syne" }}>3 · How can the RTE act to further increase trust in “{tr.pickName}”?</div>
          <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {(tr.acts || []).map((s: any, i: number) => (
                <span key={i} style={{ background: s.c, padding: "9px 13px", border: "2px solid #0d1815", borderRadius: 6, font: `600 14px/1.3 ${SANS}`, boxShadow: "2px 2px 0 #0d1815", transform: `rotate(${s.rot})` }}>{s.t}</span>
              ))}
            </div>
            <input onKeyDown={tr.addAct} placeholder="+ RTE action, press Enter" style={{ all: "unset", boxSizing: "border-box", borderBottom: "1.5px dashed #0d181888", padding: "5px 2px", font: `500 14px ${SANS}` }} />
          </div>
        </div>
      ) : (
        <div style={{ border: "2px dashed #0d181866", borderRadius: 10, padding: "10px 14px", font: `500 13.5px ${SANS}`, color: "#4d5a52" }}>3 · Tap ★ on one activity, then capture how the RTE can increase the trust built in it. 4 · Be prepared to share with the class.</div>
      )}
    </div>
  );
}

// Tuckman (1965): Forming, Storming, Norming, Performing. Team performance and trust dip while a group
// storms, then climb (the team performance curve); the leadership that helps most moves from directing
// to coaching, supporting and finally delegating (situational leadership).
const STAGE = [
  { feel: "Polite, unsure, waiting to be told", mood: "Dependence", lead: "Directing", y: 66 },
  { feel: "Conflict, pushback, testing limits", mood: "Conflict", lead: "Coaching", y: 84 },
  { feel: "Agreements stick, teams help each other", mood: "Cohesion", lead: "Supporting", y: 44 },
  { feel: "Self-organizing, high trust, predictable", mood: "Interdependence", lead: "Delegating", y: 14 },
];

function GrowthCurve({ heads, at }: { heads: any[]; at: number | null }) {
  // Four columns; each stage's point sits over its column. y is in % of the curve's height.
  const X = [12.5, 37.5, 62.5, 87.5], H = 150, py = (i: number) => (STAGE[i]!.y / 100) * H;
  const d = `M0 ${py(0) - 8} C ${X[0]! + 8} ${py(0)}, ${X[1]! - 14} ${py(1)}, ${X[1]} ${py(1)} S ${X[2]! - 10} ${py(2) + 6}, ${X[2]} ${py(2)} S ${X[3]! - 8} ${py(3) + 4}, ${X[3]} ${py(3)} L 100 ${py(3) - 12}`;
  return (
    <div style={{ position: "relative", height: H + 64 }}>
      <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" style={{ position: "absolute", left: 0, right: 0, top: 18, width: "100%", height: H, overflow: "visible" }} aria-hidden="true">
        <defs>
          <linearGradient id="tk-fill" x1="0" x2="1" y1="0" y2="0">
            {heads.map((h, i) => <stop key={i} offset={`${X[i]}%`} stopColor={h.c} stopOpacity=".2" />)}
          </linearGradient>
          <linearGradient id="tk-line" x1="0" x2="1" y1="0" y2="0">
            {heads.map((h, i) => <stop key={i} offset={`${X[i]}%`} stopColor={h.c} />)}
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2="100" y1={H * f} y2={H * f} stroke="#0d181814" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
        <path d={`${d} L 100 ${H} L 0 ${H} Z`} fill="url(#tk-fill)" />
        <path d={d} fill="none" stroke="url(#tk-line)" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span style={{ position: "absolute", left: 0, top: 0, font: MONO, fontSize: 10, letterSpacing: ".08em", color: "#4d5a52" }}>↑ ART PERFORMANCE AND TRUST</span>
      <span style={{ position: "absolute", right: 0, top: 0, font: MONO, fontSize: 10, letterSpacing: ".08em", color: "#4d5a52" }}>TIME AS A TEAM OF TEAMS →</span>
      {heads.map((h, i) => {
        const top = 18 + py(i), mine = at === i;
        return (
          <div key={i} style={{ position: "absolute", left: `${X[i]}%`, top, transform: "translate(-50%,-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            {mine ? <span style={{ position: "absolute", bottom: "calc(100% + 4px)", background: "#ffd37a", border: "2px solid #0d1815", borderRadius: 99, padding: "2px 9px", font: "700 10.5px 'JetBrains Mono'", whiteSpace: "nowrap", boxShadow: "2px 2px 0 #0d1815" }}>◆ YOUR ART</span> : null}
            <span style={{ width: mine ? 50 : 42, height: mine ? 50 : 42, borderRadius: 99, background: h.c, color: "#fff", display: "grid", placeItems: "center", font: "800 20px Syne", border: "3px solid #fff", boxShadow: mine ? "0 0 0 4px #ffd37a, 0 2px 6px #0004" : "0 2px 6px #0003" }}>{i + 1}</span>
          </div>
        );
      })}
      {heads.map((h, i) => (
        <div key={"t" + i} style={{ position: "absolute", left: `${i * 25}%`, width: "25%", top: H + 26, textAlign: "center", padding: "0 6px", boxSizing: "border-box" }}>
          <b style={{ display: "block", font: "800 17px Syne", color: h.c }}>{h.name}{i === 1 ? " ↘" : i ? " ↗" : ""}</b>
        </div>
      ))}
    </div>
  );
}

export function TuckBoardView({ v }: { v: any }) {
  const tk = v.tuck, heads: any[] = tk.heads || [], at = heads.findIndex((h) => h.here);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        {label("AS A CLASS, WORK EACH TUCKMAN STAGE · ADD STICKIES IN EACH CELL")}
        <button onClick={tk.togIdeas} style={{ cursor: "pointer", marginLeft: "auto", padding: "5px 12px", borderRadius: 99, border: "2px solid #0d1815", background: "#fff", font: `700 12px ${SANS}` }}>{tk.ideaL}</button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 980, display: "grid", gridTemplateColumns: "230px repeat(4,minmax(170px,1fr))" }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 6, padding: "0 14px 14px 0", font: `500 12.5px/1.4 ${SANS}`, color: "#35534f" }}>
            <b style={{ font: "800 15px Syne", color: "#06384a" }}>Growing a team of teams</b>
            Every ART moves through the stages, and storming is a normal dip before the climb. The RTE’s style moves with it, from directing to delegating.
          </div>
          <div style={{ gridColumn: "2 / -1", padding: "0 6px" }}>
            <GrowthCurve heads={heads} at={at < 0 ? null : at} />
          </div>
          <span style={{ background: "#0d1815", color: "#9fc5cb", font: MONO, fontSize: 10.5, letterSpacing: ".08em", padding: "10px 14px", display: "flex", alignItems: "center" }}>WHAT IT LOOKS LIKE · RTE STYLE</span>
          {heads.map((h, i) => (
            <div key={i} style={{ background: "#fffaf0", border: "1.5px solid #06384a", borderTop: `4px solid ${h.c}`, padding: "8px 10px", display: "flex", flexDirection: "column", gap: 5 }}>
              <span style={{ font: `600 12.5px/1.35 ${SANS}`, color: "#0d1815" }}>{STAGE[i]!.feel}</span>
              <span style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ background: h.c, color: "#fff", borderRadius: 99, padding: "2px 9px", font: `700 11px ${SANS}` }}>RTE: {STAGE[i]!.lead}</span>
                <span style={{ font: `500 11.5px ${SANS}`, color: "#4d5a52" }}>{STAGE[i]!.mood}</span>
              </span>
              <button onClick={h.mark} style={{ cursor: "pointer", alignSelf: "flex-start", marginTop: 2, padding: "2px 9px", borderRadius: 99, border: "1.5px dashed #0d181888", background: h.pinBg, font: "700 10.5px 'JetBrains Mono'", letterSpacing: ".04em" }}>{h.pinL}</button>
            </div>
          ))}
          {(tk.rows || []).map((r: any, ri: number) => (
            <Fragment key={ri}>
              <div style={{ background: "#06384a", color: "#fff", padding: "16px 14px", font: `800 16px/1.3 ${SANS}`, border: "1px solid #06384a", display: "flex", alignItems: "center" }}>{r.q}</div>
              {(r.cells || []).map((c: any, ci: number) => (
                <div key={ci} style={{ border: "1.5px solid #06384a", borderTop: `4px solid ${c.c}`, background: at === ci ? "#fffdf2" : "#fff", padding: 8, display: "flex", flexDirection: "column", gap: 6, minHeight: 180 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignContent: "flex-start", flex: 1 }}>
                    {(c.list || []).map((s: any, si: number) => (
                      <span key={si} style={{ background: s.c, padding: "7px 10px", border: "2px solid #0d1815", borderRadius: 6, font: `600 13px/1.3 ${SANS}`, boxShadow: "2px 2px 0 #0d1815", maxWidth: "100%", display: "inline-flex", gap: 6, alignItems: "flex-start", transform: `rotate(${s.rot})` }}>
                        <span>{s.t}</span>
                        <button onClick={s.del} aria-label="Remove" style={{ cursor: "pointer", border: 0, background: "none", padding: 0, opacity: 0.45 }}>✕</button>
                      </span>
                    ))}
                  </div>
                  {tk.ideas ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      {(c.ideas || []).map((x: any, xi: number) => (
                        <button key={xi} onClick={x.go} style={{ cursor: "pointer", textAlign: "left", padding: "3px 7px", borderRadius: 6, border: "1px dashed #0d181888", background: "#fffaf0", font: `500 11.5px/1.3 ${SANS}` }}>+ {x.t}</button>
                      ))}
                    </div>
                  ) : null}
                  <input onKeyDown={c.onKey} placeholder="+ sticky, Enter" style={{ all: "unset", boxSizing: "border-box", borderBottom: "1.5px dashed #0d181888", padding: "5px 2px", font: `500 13px ${SANS}`, width: "100%" }} />
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
