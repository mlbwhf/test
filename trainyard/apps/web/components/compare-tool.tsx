"use client";

// The comparison picker: tick the tools you use or are weighing and the needs that matter. One
// fit matrix answers it: a column per tool with a score, a row per need with a yes / partly / no
// mark. Tap a mark to read the evidence. The facts are the comparison table's own.

import Link from "next/link";
import { useState } from "react";

export interface CompareRow {
  slug: string;
  tool: string;
  hosting: string;
  pi: string;
  art: string;
  beyond: string;
  integration: string;
  pricedBy: string;
  ours?: boolean;
  /** When this tool is the better pick (competitors only). */
  when?: string;
}

type Fit = 0 | 1 | 2;
interface Need {
  id: string;
  label: string;
  short: string;
  icon: string;
  /** Which column of the table carries the evidence. */
  field: "hosting" | "pi" | "beyond" | "integration" | "pricedBy";
  fit: Record<string, Fit>;
}

/** Each need, and how far each tool meets it (2 yes, 1 partly, 0 no), read off the table. */
export const NEEDS: Need[] = [
  { id: "pi", label: "A purpose-built PI planning room", short: "PI planning room", icon: "▦", field: "pi", fit: { trainyard: 2, "jira-align": 2, iobeya: 2, "easy-agile": 2, "agile-hive": 2, bigpicture: 2, "piplanning-io": 2, miro: 1 } },
  { id: "seats", label: "A price that does not grow with every person", short: "Flat price, not per person", icon: "$", field: "pricedBy", fit: { trainyard: 2, "jira-align": 0, iobeya: 2, "easy-agile": 0, "agile-hive": 0, bigpicture: 0, "piplanning-io": 2, miro: 0 } },
  { id: "ado", label: "Works with Azure DevOps", short: "Azure DevOps", icon: "⇄", field: "integration", fit: { trainyard: 2, "jira-align": 1, iobeya: 1, "easy-agile": 0, "agile-hive": 0, bigpicture: 0, "piplanning-io": 0, miro: 0 } },
  { id: "beyond", label: "More than the board: portfolio, roadmaps, reporting", short: "Portfolio, roadmaps, reporting", icon: "◫", field: "beyond", fit: { trainyard: 2, "jira-align": 2, iobeya: 2, "easy-agile": 0, "agile-hive": 2, bigpicture: 2, "piplanning-io": 0, miro: 0 } },
  { id: "host", label: "Runs on our own servers", short: "Runs on our servers", icon: "⌂", field: "hosting", fit: { trainyard: 2, "jira-align": 2, iobeya: 2, "easy-agile": 1, "agile-hive": 1, bigpicture: 1, "piplanning-io": 2, miro: 0 } },
  { id: "jira", label: "Everything stays inside Jira", short: "Stays inside Jira", icon: "J", field: "hosting", fit: { trainyard: 1, "jira-align": 1, iobeya: 0, "easy-agile": 2, "agile-hive": 2, bigpicture: 2, "piplanning-io": 1, miro: 0 } },
];
const WORD = ["No", "Partly", "Yes"] as const;
const MARK = ["✕", "½", "✓"] as const;
const FIELD_NAME = { hosting: "Hosting", pi: "PI planning", art: "ART and team boards", beyond: "Beyond planning", integration: "Integration", pricedBy: "Priced by" } as const;

export function CompareTool({ rows }: { rows: CompareRow[] }) {
  const ours = rows.find((r) => r.ours)!, theirs = rows.filter((r) => !r.ours);
  const [tools, setTools] = useState<string[]>(["jira-align", "easy-agile"]);
  const [needs, setNeeds] = useState<string[]>(["pi", "seats", "beyond"]);
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (list: string[], set: (v: string[]) => void, id: string, max: number) => set(list.includes(id) ? list.filter((x) => x !== id) : list.length < max ? [...list, id] : [...list.slice(1), id]);

  const picked = NEEDS.filter((n) => needs.includes(n.id));
  const shown = [ours, ...theirs.filter((t) => tools.includes(t.slug))];
  const score = (slug: string) => (picked.length ? Math.round((picked.reduce((n, p) => n + (p.fit[slug] ?? 0), 0) / (picked.length * 2)) * 100) : 0);
  const ranked = [...shown].sort((a, b) => score(b.slug) - score(a.slug) || (a.ours ? -1 : b.ours ? 1 : 0));
  const top = picked.length ? score(ranked[0]!.slug) : 0;
  const tie = ranked.filter((r) => score(r.slug) === top);
  const best = tie.find((t) => t.ours) ?? tie[0]!;
  const ready = shown.length > 1 && picked.length > 0;
  const tone = (pct: number) => (pct >= 75 ? "g" : pct >= 45 ? "a" : "r");

  return (
    <section className="cx" aria-label="Comparison picker">
      <div className="cx-pick">
        <fieldset className="cx-box">
          <legend><span className="cx-n">1</span> Tools you use or are weighing <small>up to 3</small></legend>
          <div className="cx-tools">
            <label className="cx-tile on locked"><input type="checkbox" checked readOnly disabled /><span className="cx-logo ours">T</span><b>Trainyard</b><small>always in</small></label>
            {theirs.map((t) => {
              const on = tools.includes(t.slug);
              return (
                <label key={t.slug} className={`cx-tile${on ? " on" : ""}`}>
                  <input type="checkbox" checked={on} onChange={() => toggle(tools, setTools, t.slug, 3)} />
                  <span className="cx-logo">{t.tool.replace(/[^A-Za-z]/g, "").slice(0, 2)}</span>
                  <b>{t.tool}</b>
                </label>
              );
            })}
          </div>
        </fieldset>
        <fieldset className="cx-box">
          <legend><span className="cx-n">2</span> What matters to you</legend>
          <div className="cx-needs">
            {NEEDS.map((n) => {
              const on = needs.includes(n.id);
              return (
                <label key={n.id} className={`cx-need${on ? " on" : ""}`}>
                  <input type="checkbox" checked={on} onChange={() => toggle(needs, setNeeds, n.id, NEEDS.length)} />
                  <span className="cx-ico" aria-hidden>{n.icon}</span>
                  <span>{n.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="cx-out" aria-live="polite">
        {!ready ? (
          <p className="cx-hint">{shown.length < 2 ? "Tick at least one tool to line it up against Trainyard." : "Tick at least one need to score the tools."}</p>
        ) : (
          <>
            <div className="cx-verdict" key={`${tools.join()}|${needs.join()}`}>
              <span className="cx-tag">ON WHAT YOU TICKED</span>
              <h3>{tie.length > 1 ? `${tie.map((t) => t.tool).join(" and ")} fit equally well.` : `${best.tool} fits best.`}</h3>
              {!best.ours && tie.length === 1 && best.when ? <p>{best.when}</p> : null}
            </div>
            <div className="cx-scroll">
              <table className="cx-matrix" style={{ ["--cols" as string]: ranked.length }}>
                <thead>
                  <tr>
                    <th scope="col" className="cx-corner">Your needs</th>
                    {ranked.map((r) => (
                      <th key={r.slug} scope="col" className={r.ours ? "ours" : ""}>
                        <span className="cx-tname">{r.tool}{r === best && tie.length === 1 ? <em>Best fit</em> : null}</span>
                        <span className={`cx-score ${tone(score(r.slug))}`}><b>{score(r.slug)}%</b><i style={{ width: `${score(r.slug)}%` }} /></span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {picked.map((p) => (
                    <tr key={p.id}>
                      <th scope="row"><span className="cx-rh"><span className="cx-ico" aria-hidden>{p.icon}</span>{p.short}</span></th>
                      {ranked.map((r) => {
                        const f = (p.fit[r.slug] ?? 0) as Fit;
                        const k = `${p.id}:${r.slug}`;
                        return (
                          <td key={r.slug} className={r.ours ? "ours" : ""}>
                            <button className={`cx-mark f${f}`} aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)} aria-label={`${r.tool}, ${p.short}: ${WORD[f]}. Show evidence`}>
                              <span aria-hidden>{MARK[f]}</span>{WORD[f]}
                            </button>
                            {open === k ? <p className="cx-ev">{r[p.field]}</p> : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row" />
                    {ranked.map((r) => (
                      <td key={r.slug} className={r.ours ? "ours" : ""}>
                        {r.ours ? <Link href="/#join" className="cx-cta navy">Start free</Link> : <Link href={`/compare/${r.slug}`} className="cx-cta">vs Trainyard →</Link>}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="cx-note">Tap a mark to see the evidence behind it.</p>
          </>
        )}
      </div>
    </section>
  );
}

/** Every tool at a glance: marks for every need, with the facts folded away until asked for. */
export function CompareGrid({ rows }: { rows: CompareRow[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="cx-all">
      <div className="cx-scroll">
        <table className="cx-matrix wide">
          <thead>
            <tr>
              <th scope="col" className="cx-corner">Tool</th>
              {NEEDS.map((n) => (
                <th key={n.id} scope="col"><span className="cx-ico" aria-hidden>{n.icon}</span><span className="cx-tname sm">{n.short}</span></th>
              ))}
              <th scope="col" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className={r.ours ? "ours" : ""}>
                <th scope="row">{r.tool}</th>
                {NEEDS.map((n) => {
                  const f = (n.fit[r.slug] ?? 0) as Fit;
                  return <td key={n.id}><span className={`cx-dot f${f}`} title={WORD[f]}>{MARK[f]}<span className="sr">{WORD[f]}</span></span></td>;
                })}
                <td><button className="cx-more" aria-expanded={open === r.slug} onClick={() => setOpen(open === r.slug ? null : r.slug)}>{open === r.slug ? "Hide" : "Details"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open ? (() => {
        const r = rows.find((x) => x.slug === open)!;
        return (
          <dl className="cx-facts" key={open}>
            <h3>{r.tool}</h3>
            {(Object.keys(FIELD_NAME) as (keyof typeof FIELD_NAME)[]).map((k) => (
              <div key={k}><dt>{FIELD_NAME[k]}</dt><dd>{r[k]}</dd></div>
            ))}
          </dl>
        );
      })() : null}
      <p className="cx-legend"><span className="cx-dot f2">✓</span> Yes <span className="cx-dot f1">½</span> Partly <span className="cx-dot f0">✕</span> No · Details shows the facts each mark is read from.</p>
    </div>
  );
}
