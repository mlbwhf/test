"use client";

// Lesson 5, Identify strategic themes (Leading SAFe and Implementing SAFe): up to three Strategic
// Themes, each one
//   1. named as an objective,
//   2. checked with VRIO (Barney): is it valuable, rare, costly to imitate, and is the enterprise
//      organized to capture it? The first "no" says what kind of advantage it gives; a theme
//      that is valuable and rare differentiates the business from business as usual,
//   3. written as an Objective with its Key Results tracked by quarter, as on SAFe's OKR template:
//      each quarter's arrow shows the move from the quarter before, green when it heads towards
//      the key result's goal.
// State: the lpm board's "sth" record ({ themes, cur }), one per team.

import { useState } from "react";

type Yn = "y" | "n" | "";
interface Kr { t: string; q: string[] }
interface Theme { o: string; v: Record<string, Yn>; krs: Kr[] }
interface Ex { o: string; krs: { t: string; q: string[] }[] }
interface Ref { t: string; by: string; url?: string }

const VRIO: { k: string; w: string; q: string; no: string }[] = [
  { k: "V", w: "Valuable", q: "Does it let the portfolio seize an opportunity or neutralize a threat?", no: "Competitive disadvantage" },
  { k: "R", w: "Rare", q: "Do only a few competitors have it, or are pursuing it?", no: "Competitive parity" },
  { k: "I", w: "Costly to imitate", q: "Would it be hard or costly for others to copy?", no: "Temporary competitive advantage" },
  { k: "O", w: "Organized", q: "Is the enterprise organized (people, processes, funding) to capture its value?", no: "Unused competitive advantage" },
];
const OUT: Record<string, [string, string, string]> = {
  "Competitive disadvantage": ["#c8372d", "#fff", "Not a strategic theme yet: it does not create value. Rethink or drop it."],
  "Competitive parity": ["#8a8a99", "#fff", "Keeps up with the market, no more. Business as usual, not a differentiator."],
  "Temporary competitive advantage": ["#f2b01e", "#14123a", "Differentiates now, but others can copy it. Plan how to stay ahead."],
  "Unused competitive advantage": ["#8e5bd0", "#fff", "Differentiating, but the enterprise is not set up to capture it. The theme should drive that change."],
  "Sustained competitive advantage": ["#1f9d55", "#fff", "A true differentiator the enterprise can capture. A strong strategic theme."],
};
const QS = ["Q1", "Q2", "Q3", "Q4"];
const blankTheme = (): Theme => ({ o: "", v: {}, krs: [{ t: "", q: ["", "", "", ""] }, { t: "", q: ["", "", "", ""] }] });
const num = (s: string) => {
  const m = String(s ?? "").replace(",", ".").match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
};
/** Key results that aim to lower a number: a fall is progress. */
const lowerIsBetter = (t: string) => /\b(reduce|decrease|lower|cut|shorten|minimi[sz]e|drop)\b/i.test(t);

function verdict(v: Record<string, Yn>): { label: string; open: string | null } {
  for (const x of VRIO) {
    if (!v[x.k]) return { label: "", open: x.k };
    if (v[x.k] === "n") return { label: x.no, open: null };
  }
  return { label: "Sustained competitive advantage", open: null };
}

export function LpmThemes({ v }: { v: { d: { themes: Theme[]; cur: number }; set: (p: unknown) => void; example: Ex | null; refs: Ref[]; readOnly: boolean } }) {
  const themes: Theme[] = v.d.themes?.length ? v.d.themes : [blankTheme()];
  const cur = Math.min(v.d.cur ?? 0, themes.length - 1);
  const th = themes[cur]!;
  const [showRefs, setShowRefs] = useState(false);
  const save = (next: Theme[], c = cur) => v.set({ themes: next, cur: c });
  const setTh = (p: Partial<Theme>) => save(themes.map((x, i) => (i === cur ? { ...x, ...p } : x)));
  const setKr = (j: number, p: Partial<Kr>) => setTh({ krs: th.krs.map((k, i) => (i === j ? { ...k, ...p } : k)) });
  const ro = v.readOnly;
  const vd = verdict(th.v ?? {});
  const stopAt = VRIO.findIndex((x) => th.v?.[x.k] === "n");
  const differentiates = th.v?.V === "y" && th.v?.R === "y";

  return (
    <div className="sth">
      <div className="sth-tabs" role="tablist" aria-label="Your strategic themes">
        {themes.map((x, i) => {
          const r = verdict(x.v ?? {});
          return (
            <button key={i} role="tab" aria-selected={i === cur} className={`sth-tab${i === cur ? " on" : ""}`} onClick={() => v.set({ cur: i })}>
              <span className="sth-k">THEME {i + 1}</span>
              <b>{x.o.trim() || "Not named yet"}</b>
              {r.label ? <i style={{ background: OUT[r.label]![0], color: OUT[r.label]![1] }}>{r.label.replace("competitive ", "")}</i> : <i className="open">VRIO open</i>}
            </button>
          );
        })}
        {themes.length < 3 && !ro ? (
          <button className="sth-tab add" onClick={() => save([...themes, blankTheme()], themes.length)}>
            <span className="sth-k">THEME {themes.length + 1}</span>
            <b>+ Add a theme</b>
            <i className="open">aim for three</i>
          </button>
        ) : null}
      </div>

      <section className="sth-card">
        <div className="sth-h">
          <span className="sth-n">1</span>
          <b>Name the Strategic Theme</b>
          <span className="sth-hint">A differentiating business objective for the coming year, stated as an outcome.</span>
        </div>
        <input
          className="sth-obj"
          key={`o${cur}|${th.o}`}
          defaultValue={th.o}
          disabled={ro}
          onBlur={(e) => e.target.value !== th.o && setTh({ o: e.target.value })}
          placeholder="e.g. Achieve a dominant position within the autonomous delivery market"
          aria-label={`Strategic theme ${cur + 1}`}
        />
        {themes.length > 1 && !ro ? (
          <button className="sth-link" onClick={() => save(themes.filter((_, i) => i !== cur), Math.max(0, cur - 1))}>
            Remove this theme
          </button>
        ) : null}
      </section>

      <section className="sth-card">
        <div className="sth-h">
          <span className="sth-n">2</span>
          <b>Does it differentiate your business from business as usual? Check it with VRIO</b>
          <span className="sth-hint">Answer in order; the first “no” tells you what kind of advantage the theme gives.</span>
        </div>
        <div className="sth-vrio">
          {VRIO.map((x, i) => {
            const a = th.v?.[x.k] ?? "";
            const off = stopAt >= 0 && i > stopAt;
            return (
              <div key={x.k} className={`sth-v${off ? " off" : ""}${a === "y" ? " yes" : a === "n" ? " no" : ""}`}>
                <span className="sth-letter">{x.k}</span>
                <b>{x.w}</b>
                <span className="sth-q">{x.q}</span>
                <div className="sth-yn" role="group" aria-label={x.w}>
                  {(["y", "n"] as const).map((o) => (
                    <button key={o} disabled={ro || off} aria-pressed={a === o} className={a === o ? `on ${o}` : ""} onClick={() => setTh({ v: { ...th.v, [x.k]: a === o ? "" : o } })}>
                      {o === "y" ? "Yes" : "No"}
                    </button>
                  ))}
                </div>
                {a === "n" ? <span className="sth-stop">→ {x.no}</span> : null}
              </div>
            );
          })}
          <div className="sth-out" style={vd.label ? { background: OUT[vd.label]![0], color: OUT[vd.label]![1] } : undefined}>
            <span className="sth-k">RESULT</span>
            <b>{vd.label || `Answer ${vd.open} next`}</b>
            <span>{vd.label ? OUT[vd.label]![2] : "Work through Valuable, Rare, Costly to imitate and Organized."}</span>
          </div>
        </div>
        <p className={`sth-diff${th.v?.V && th.v?.R ? (differentiates ? " ok" : " not") : ""}`}>
          {th.v?.V && th.v?.R
            ? differentiates
              ? "✓ Valuable and rare: this theme differentiates your business from business as usual."
              : "✕ Not both valuable and rare: this reads as business as usual. Sharpen it or replace it."
            : "Differentiates from business as usual? Valuable and Rare answer that."}
        </p>
      </section>

      <section className="sth-card">
        <div className="sth-h">
          <span className="sth-n">3</span>
          <b>Write it as an Objective with Key Results, tracked by quarter</b>
          <span className="sth-hint">Two to five measurable key results. Enter where each stands at the end of every quarter; the arrows show the trend.</span>
        </div>
        <div className="sth-scroll">
          <table className="sth-okr">
            <thead>
              <tr>
                <th>Objective</th>
                <th>Key Results</th>
                {QS.map((q) => (
                  <th key={q} className="q">
                    {q}
                  </th>
                ))}
                <th aria-label="Remove" />
              </tr>
            </thead>
            <tbody>
              {th.krs.map((k, j) => {
                const down = lowerIsBetter(k.t);
                return (
                  <tr key={j}>
                    {j === 0 ? (
                      <td rowSpan={th.krs.length} className="obj">
                        {th.o.trim() || <span className="faint">Name the theme in step 1</span>}
                      </td>
                    ) : null}
                    <td className="kr">
                      <textarea key={`k${cur}-${j}|${k.t}`} defaultValue={k.t} disabled={ro} rows={2} placeholder="e.g. Increase Net Promoter Score from 35 to 60" onBlur={(e) => e.target.value !== k.t && setKr(j, { t: e.target.value })} aria-label={`Key result ${j + 1}`} />
                    </td>
                    {QS.map((q, qi) => {
                      const val = k.q?.[qi] ?? "";
                      const a = num(val), b = qi ? num(k.q?.[qi - 1] ?? "") : null;
                      const dir = a !== null && b !== null && a !== b ? (a > b ? "up" : "down") : "";
                      const good = dir ? (dir === "up") !== down : false;
                      return (
                        <td key={q} className="q">
                          <span className="sth-cell">
                            {dir ? (
                              <i className={`sth-arrow ${dir} ${good ? "good" : "bad"}`} aria-label={`${dir === "up" ? "Up" : "Down"} from ${QS[qi - 1]}, ${good ? "towards" : "away from"} the goal`}>
                                {dir === "up" ? "⬆" : "⬇"}
                              </i>
                            ) : null}
                            <input key={`q${cur}-${j}-${qi}|${val}`} defaultValue={val} disabled={ro} placeholder="–" onBlur={(e) => e.target.value !== val && setKr(j, { q: QS.map((_, x) => (x === qi ? e.target.value : (k.q?.[x] ?? ""))) })} aria-label={`${q} for key result ${j + 1}`} />
                          </span>
                        </td>
                      );
                    })}
                    <td className="rm">
                      {th.krs.length > 1 && !ro ? (
                        <button onClick={() => setTh({ krs: th.krs.filter((_, x) => x !== j) })} aria-label={`Remove key result ${j + 1}`}>
                          ✕
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="sth-row">
          {!ro && th.krs.length < 5 ? (
            <button className="sth-btn" onClick={() => setTh({ krs: [...th.krs, { t: "", q: ["", "", "", ""] }] })}>
              + Key result
            </button>
          ) : null}
          <span className="sth-hint">
            {th.krs.filter((k) => k.t.trim()).length} key result{th.krs.filter((k) => k.t.trim()).length === 1 ? "" : "s"} · aim for two to five
          </span>
          {v.example && !ro ? (
            <button className="sth-link" onClick={() => setTh({ o: v.example!.o, krs: v.example!.krs.map((k) => ({ t: k.t, q: [...k.q] })) })}>
              Load the SAFe example into this theme
            </button>
          ) : null}
        </div>
      </section>

      {v.refs.length ? (
        <section className="sth-refs">
          <button className="sth-link" aria-expanded={showRefs} onClick={() => setShowRefs((s) => !s)}>
            {showRefs ? "▾" : "▸"} References: VRIO and Strategic Themes ({v.refs.length})
          </button>
          {showRefs ? (
            <ol>
              {v.refs.map((r, i) => (
                <li key={i}>
                  {r.url ? (
                    <a href={r.url} target="_blank" rel="noopener noreferrer">
                      {r.t}
                    </a>
                  ) : (
                    <b>{r.t}</b>
                  )}
                  <span> · {r.by}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
