"use client";

// SAFe for Architects lesson 1, Role identification and team formation, as one board:
// - the domains × roles worksheet, where each person marks + (a strength) or − (where they want to
//   grow) in the column of their SAFe architect role, and sees the group's marks beside their own;
// - a customer lens on each role: whose outcome the role serves, written by the group;
// - each person's role shift, from how they architect today to how an Agile architect works;
// - team formation: the group's coverage per domain, the gaps no one covers, and who to pair with.
// One board per group (the frame's state); every person's marks are kept under their own key.

import { useEffect, useMemo, useState } from "react";
import type { BoardProps } from "@/components/exercise-boards";
import { BoardTour, type TourStep } from "@/components/board-tour";

type Mark = "+" | "-";
interface Person {
  role?: number;
  marks?: Record<string, Mark>;
  from?: string;
  to?: string;
}

const ROLES = [
  { name: "Enterprise Architect", scope: "across Value Streams", col: "#2f6db5", tint: "#dbe7f6", serves: "Business Owners and the portfolio: strategy turned into a technology vision" },
  { name: "Solution Architect", scope: "across systems", col: "#d9601a", tint: "#fbe3d3", serves: "The Solution’s customers: every system working together as one solution" },
  { name: "System Architect", scope: "single system", col: "#7f9c12", tint: "#eef3d2", serves: "The ART’s teams and the end users: a system that delivers value fast and safely" },
];
const DOMAINS = ["Business Architecture", "Information Architecture", "Application Architecture", "Technical Architecture"];
const NAME_KEY = "trainyard.archName";
const INK = "#0d1815";
const SANS = "'Helvetica Neue',Helvetica,Arial";
const MONO = "600 11px 'JetBrains Mono'";
const label = (t: string, c = "#4d5a52") => <span style={{ font: MONO, letterSpacing: ".08em", color: c, textTransform: "uppercase" }}>{t}</span>;
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

const TOUR: TourStep[] = [
  { target: "you", title: "Start with you", text: "Type your name and press “That’s me”, then pick the SAFe architect role closest to the one you play today. Everyone in your group does the same on this one shared board.", tryIt: "Maya Chen → Solution Architect." },
  { target: "sheet", title: "Mark your domains", text: "In your role’s column, tap a domain once for + (a strength), twice for − (where you want to grow), a third time to clear. The initials of everyone who marked a cell show inside it. Add the domains your organization has in the two empty rows.", tryIt: "+ on Application Architecture, − on Business Architecture." },
  { target: "lens", title: "Look through the customer’s eyes", text: "The customer lens row asks whose outcome each role serves. Rewrite each cell as a group: who would thank this architect, and for what?" },
  { target: "shift", title: "Write your role shift", text: "From: how you architect today. To: how you will work as an Agile architect. Everyone’s shift appears as a card, so the group sees the change together." },
  { target: "team", title: "Form your team", text: "This panel builds itself from the marks: the roles in the group, the domains no one covers (gaps), and who can help whom (each − paired with someone’s +). Use it to agree your team, then share it with the class." },
];

export function ArchRolesBoard({ st, op, readOnly }: BoardProps) {
  const [me, setMe] = useState("");
  const [draft, setDraft] = useState("");
  useEffect(() => {
    try {
      const n = localStorage.getItem(NAME_KEY) || "";
      setMe(n);
      setDraft(n);
    } catch {}
  }, []);
  const saveName = () => {
    const n = draft.trim();
    if (!n) return;
    setMe(n);
    try {
      localStorage.setItem(NAME_KEY, n);
    } catch {}
  };

  const people = useMemo(
    () =>
      Object.entries(st)
        .filter(([k, v]) => k.startsWith("p:") && v && typeof v === "object")
        .map(([k, v]) => ({ name: k.slice(2), ...(v as Person) }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [st],
  );
  const mine: Person = (st["p:" + me] as Person | undefined) ?? {};
  const setMine = (p: Partial<Person>) => !readOnly && me && op({ key: "p:" + me, op: "set", value: { ...mine, ...p } });
  const extra = Array.isArray(st.dom) ? (st.dom as string[]) : ["", ""];
  const domains = [...DOMAINS, ...[0, 1].map((i) => (extra[i] ? `${extra[i]} Architecture` : ""))];
  const cust = (st.cust && typeof st.cust === "object" ? st.cust : {}) as Record<string, string>;
  const key = (d: number, r: number) => `${d}|${r}`;

  const cycle = (d: number, r: number) => {
    if (!me || readOnly) return;
    const m = { ...(mine.marks ?? {}) }, k = key(d, r);
    m[k] = m[k] === "+" ? "-" : m[k] === "-" ? (undefined as unknown as Mark) : "+";
    if (!m[k]) delete m[k];
    setMine({ marks: m, role: mine.role ?? r });
  };

  // Team formation: strengths per domain across the group, the gaps, and who covers whose growth.
  const strong = (d: number) => people.filter((p) => Object.entries(p.marks ?? {}).some(([k, v]) => v === "+" && k.startsWith(d + "|")));
  const gaps = domains.map((n, d) => ({ n, d })).filter((x) => x.n && people.length && !strong(x.d).length);
  const pairs = people.flatMap((p) =>
    Object.entries(p.marks ?? {})
      .filter(([, v]) => v === "-")
      .map(([k]) => {
        const d = +k.split("|")[0]!;
        const by = strong(d).filter((q) => q.name !== p.name);
        return { who: p.name, dom: domains[d] ?? "", by: by.map((q) => q.name) };
      }),
  );

  return (
    <div data-tour-scope="arch-roles" style={{ display: "flex", flexDirection: "column", gap: 16, font: `500 14px ${SANS}`, color: INK }}>
      <BoardTour id="arch-roles" title="Role identification" steps={TOUR} />
      {/* who am I */}
      <div data-tour="you" style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", border: `2px solid ${INK}`, borderRadius: 10, background: "#fffaf0", padding: "12px 14px", boxShadow: `3px 3px 0 ${INK}` }}>
        {label("1 · You")}
        {me ? (
          <b style={{ font: "800 16px Syne" }}>
            {me}{" "}
            <button onClick={() => setMe("")} style={{ all: "unset", cursor: "pointer", font: `600 12px ${SANS}`, color: "#4d5a52", textDecoration: "underline" }}>
              change
            </button>
          </b>
        ) : (
          <span style={{ display: "flex", gap: 6 }}>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveName()} placeholder="Your name" aria-label="Your name" style={{ all: "unset", borderBottom: "1.5px dashed #0d181888", padding: "3px 2px", minWidth: 160 }} />
            <button onClick={saveName} style={{ cursor: "pointer", padding: "4px 12px", borderRadius: 8, border: `1.5px solid ${INK}`, background: "#ffd37a", font: `700 12px ${SANS}` }}>
              That’s me
            </button>
          </span>
        )}
        <span style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          {label("My SAFe role")}
          {ROLES.map((r, i) => (
            <button key={r.name} disabled={!me || readOnly} onClick={() => setMine({ role: i })} style={{ cursor: me ? "pointer" : "default", padding: "6px 12px", borderRadius: 99, border: `2px solid ${r.col}`, background: mine.role === i ? r.col : "#fff", color: mine.role === i ? "#fff" : INK, font: `700 13px ${SANS}`, opacity: me ? 1 : 0.5 }}>
              {r.name}
            </button>
          ))}
        </span>
      </div>

      {/* the worksheet */}
      <div data-tour="sheet" style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 760, display: "grid", gridTemplateColumns: "minmax(170px,1fr) repeat(3,minmax(190px,1.3fr))", border: `2px solid ${INK}`, borderRadius: 10, overflow: "hidden", background: "#fff" }}>
          <div style={{ padding: 12, background: "#f4f1e8", borderRight: `2px solid ${INK}`, borderBottom: `2px solid ${INK}`, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 4 }}>
            {label("2 · Common domains")}
            <span style={{ font: `500 12px/1.35 ${SANS}`, color: "#4d5a52" }}>Tap a cell in your role’s column: + strength, − where you want to grow, tap again to clear.</span>
          </div>
          {ROLES.map((r, i) => (
            <div key={r.name} style={{ background: r.col, color: "#fff", padding: "12px 12px 10px", borderBottom: `2px solid ${INK}`, borderLeft: i ? "2px solid #ffffff66" : undefined, position: "relative" }}>
              <b style={{ font: "800 17px Syne", display: "block" }}>{r.name}</b>
              <span style={{ font: `italic 500 13px ${SANS}`, opacity: 0.95 }}>↓ {r.scope}</span>
            </div>
          ))}
          {/* customer lens */}
          <div data-tour="lens" style={{ padding: "10px 12px", background: "#fff3c4", borderRight: `2px solid ${INK}`, borderBottom: `2px solid ${INK}` }}>
            <b style={{ font: "800 14px Syne" }}>Customer lens</b>
            <div style={{ font: `500 12px/1.35 ${SANS}`, color: "#4d5a52" }}>Whose outcome does this role serve? What would they thank you for?</div>
          </div>
          {ROLES.map((r, i) => (
            <div key={r.name} style={{ background: "#fff8dc", borderBottom: `2px solid ${INK}`, borderLeft: "1px solid #0d181833", padding: 8 }}>
              <textarea key={"c" + i + (cust[i] ?? "")} defaultValue={cust[i] ?? ""} placeholder={r.serves} disabled={readOnly} onBlur={(e) => e.target.value !== (cust[i] ?? "") && op({ key: "cust", op: "set", value: { ...cust, [i]: e.target.value } })} rows={2} aria-label={`Customer of the ${r.name}`} style={{ all: "unset", boxSizing: "border-box", width: "100%", font: `500 13px/1.35 ${SANS}`, whiteSpace: "pre-wrap" }} />
            </div>
          ))}
          {domains.map((dn, d) => (
            <div key={d} style={{ display: "contents" }}>
              <div style={{ padding: "10px 12px", borderRight: `2px solid ${INK}`, borderTop: d ? "1px solid #0d181833" : undefined, background: "#faf8f2", display: "flex", alignItems: "center", font: `700 14px ${SANS}` }}>
                {d < DOMAINS.length ? (
                  dn
                ) : (
                  <span style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
                    <input key={"d" + d + (extra[d - DOMAINS.length] ?? "")} defaultValue={extra[d - DOMAINS.length] ?? ""} disabled={readOnly} placeholder={d === DOMAINS.length ? "e.g. Security" : "e.g. Data"} aria-label="Add a domain" onBlur={(e) => { const x = [...extra]; x[d - DOMAINS.length] = e.target.value.trim(); op({ key: "dom", op: "set", value: x }); }} style={{ all: "unset", width: 96, borderBottom: "1.5px solid #0d1815", font: `700 14px ${SANS}` }} />
                    Architecture
                  </span>
                )}
              </div>
              {ROLES.map((r, ri) => {
                const marks = people.map((p) => ({ p: p.name, m: p.marks?.[key(d, ri)] })).filter((x) => x.m);
                const plus = marks.filter((x) => x.m === "+").length, minus = marks.length - plus;
                const my = mine.marks?.[key(d, ri)];
                const usable = !!dn && !!me && !readOnly;
                return (
                  <button key={ri} onClick={() => usable && cycle(d, ri)} disabled={!usable} aria-label={`${dn || "Domain"}, ${r.name}: ${my === "+" ? "strength" : my === "-" ? "growth" : "not marked"}`} style={{ all: "unset", cursor: usable ? "pointer" : "default", boxSizing: "border-box", borderTop: d ? "1px solid #0d181833" : undefined, borderLeft: "1px solid #0d181833", background: plus > minus ? r.tint : "#fff", padding: "8px 10px", minHeight: 62, display: "flex", alignItems: "center", gap: 10, opacity: dn ? 1 : 0.45 }}>
                    <span style={{ flex: "none", width: 64, display: "flex", justifyContent: "center", gap: 2, font: "800 24px Syne", color: "#c9cfc9" }}>
                      <span style={{ color: my === "+" ? "#1f8a4c" : undefined }}>+</span>/<span style={{ color: my === "-" ? "#c2412d" : undefined }}>−</span>
                    </span>
                    <span style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                      {marks.map((x) => (
                        <span key={x.p} title={`${x.p}: ${x.m === "+" ? "strength" : "wants to grow"}`} style={{ width: 24, height: 24, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", font: `800 10px ${SANS}`, color: "#fff", background: x.m === "+" ? "#1f8a4c" : "#c2412d", border: x.p === me ? `2px solid ${INK}` : "2px solid #fff" }}>
                          {initials(x.p)}
                        </span>
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* role shift */}
      <div data-tour="shift" style={{ border: `2px solid ${INK}`, borderRadius: 10, background: "#fffaf0", padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
        {label("3 · My role shift: from traditional to Agile architect")}
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 10, alignItems: "center" }}>
          <textarea key={"f" + me + (mine.from ?? "")} defaultValue={mine.from ?? ""} disabled={!me || readOnly} placeholder="Today I… (e.g. hand over a big design up front)" rows={2} onBlur={(e) => e.target.value !== (mine.from ?? "") && setMine({ from: e.target.value })} style={{ all: "unset", boxSizing: "border-box", width: "100%", background: "#eceae4", borderRadius: 8, padding: "8px 10px", font: `500 14px/1.35 ${SANS}`, whiteSpace: "pre-wrap" }} />
          <span style={{ font: "800 22px Syne" }}>→</span>
          <textarea key={"t" + me + (mine.to ?? "")} defaultValue={mine.to ?? ""} disabled={!me || readOnly} placeholder="As an Agile architect I will… (e.g. build runway with the teams, guided by customer feedback)" rows={2} onBlur={(e) => e.target.value !== (mine.to ?? "") && setMine({ to: e.target.value })} style={{ all: "unset", boxSizing: "border-box", width: "100%", background: "#d9f2e3", borderRadius: 8, padding: "8px 10px", font: `500 14px/1.35 ${SANS}`, whiteSpace: "pre-wrap" }} />
        </div>
        {people.some((p) => p.from || p.to) ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {people.filter((p) => p.from || p.to).map((p) => (
              <div key={p.name} style={{ flex: "1 1 260px", border: `1.5px solid ${INK}`, borderLeft: `6px solid ${ROLES[p.role ?? 0]!.col}`, borderRadius: 8, background: "#fff", padding: "8px 10px", font: `500 13px/1.4 ${SANS}` }}>
                <b>{p.name}</b> <span style={{ color: "#4d5a52" }}>· {p.role != null ? ROLES[p.role]!.name : "role not set"}</span>
                <div>
                  <span style={{ color: "#6b6b6b" }}>{p.from || "…"}</span> <b>→</b> {p.to || "…"}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* team formation */}
      <div data-tour="team" style={{ border: `2px solid ${INK}`, borderRadius: 10, background: "#fff", boxShadow: `4px 4px 0 ${INK}`, overflow: "hidden" }}>
        <div style={{ background: "#ffd37a", borderBottom: `2px solid ${INK}`, padding: "10px 14px", font: "800 16px Syne" }}>4 · Team formation</div>
        <div style={{ padding: "12px 14px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: 14 }}>
          <div>
            {label("Roles in the group")}
            {ROLES.map((r, i) => {
              const who = people.filter((p) => p.role === i);
              return (
                <div key={r.name} style={{ marginTop: 6, display: "flex", gap: 6, alignItems: "baseline", flexWrap: "wrap" }}>
                  <span style={{ width: 10, height: 10, borderRadius: 99, background: r.col, flex: "none" }} />
                  <b style={{ font: `700 13px ${SANS}` }}>{r.name}</b>
                  <span style={{ color: who.length ? INK : "#c2412d" }}>{who.length ? who.map((p) => p.name).join(", ") : "nobody yet"}</span>
                </div>
              );
            })}
          </div>
          <div>
            {label("Gaps: no strength in the group", "#c2412d")}
            <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 6 }}>
              {!people.length ? <span style={{ color: "#4d5a52" }}>Marks appear here as people fill in the worksheet.</span> : gaps.length ? gaps.map((g) => <span key={g.d} style={{ padding: "4px 10px", borderRadius: 99, background: "#ffd6cf", border: "1.5px solid #c2412d", font: `700 12.5px ${SANS}` }}>{g.n}</span>) : <span style={{ color: "#1f8a4c", fontWeight: 700 }}>✓ Every domain has a strength in the group</span>}
            </div>
          </div>
          <div>
            {label("Pair up: who covers whose growth", "#1f8a4c")}
            <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
              {pairs.length ? pairs.map((x, i) => (
                <span key={i} style={{ font: `500 13px/1.35 ${SANS}` }}>
                  <b>{x.who}</b> grows in {x.dom}: {x.by.length ? <>pair with <b>{x.by.join(", ")}</b></> : <span style={{ color: "#c2412d" }}>no one in the group yet; ask another group</span>}
                </span>
              )) : <span style={{ color: "#4d5a52" }}>Mark a − to find a partner.</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
