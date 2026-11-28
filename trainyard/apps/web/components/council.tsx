"use client";

// The Council Chamber (AI-Native Value Architect, lesson 4): the AI Risk Council drawn as its flow,
// Start → three Risk Officers in parallel → Supervisor. Each seat opens that agent's live Flowise chat
// in a window inside the exercise, beside its prompt to copy and the findings to capture. One link can
// serve the whole council; a seat can have its own link for testing that officer alone.

import { useEffect, useState } from "react";

type St = Record<string, unknown>;
type Op = (change: { key: string; op: "set"; value: unknown }) => void;
type Seat = { id: string; name: string; lens: string; color: string; prompt?: string; capture?: string };
const str = (v: unknown) => (typeof v === "string" ? v : "");
const isLink = (u: string) => /^https:\/\/[^\s]+$/.test(u);

function Box({ k, st, op, readOnly, rows, hint, label }: { k: string; st: St; op: Op; readOnly: boolean; rows: number; hint: string; label: string }) {
  const saved = str(st[k]);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return <textarea className="cc-box" rows={rows} value={v} placeholder={hint} aria-label={label} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={() => v !== saved && op({ key: k, op: "set", value: v.trim() || null })} />;
}
function Copy({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return <button className="cc-copy" onClick={() => navigator.clipboard.writeText(text).then(() => (setDone(true), window.setTimeout(() => setDone(false), 1600))).catch(() => undefined)}>{done ? "Copied ✓" : label}</button>;
}

// Node positions on the 1000 × 420 stage: Start left, officers stacked, Supervisor right.
const AT: Record<string, [number, number]> = { start: [105, 210], tech: [480, 75], bus: [480, 210], eth: [480, 345], sup: [858, 210] };

export function CouncilChamber({ config, st, op, readOnly }: { config: Record<string, unknown>; st: St; op: Op; readOnly: boolean }) {
  const seats = (config.seats as Seat[] | undefined) ?? [];
  const scenario = str(config.scenario), proposal = str(config.proposal);
  const [sel, setSel] = useState<string>(str(config.open) || "council");
  const [focus, setFocus] = useState(false);
  const [gen, setGen] = useState(0);
  const [solo, setSolo] = useState(false);
  const council = str(st["link:council"]);
  const seat = seats.find((s) => s.id === sel);
  const own = seat ? str(st[`link:${seat.id}`]) : "";
  const url = own || council;
  const captured = (s: Seat) => !!str(st[`find:${s.id}`]);
  const lit = (id: string) => !!str(st[`link:${id}`]) || !!council;
  useEffect(() => {
    if (!focus) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setFocus(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [focus]);
  const officers = seats.filter((s) => s.id !== "sup");
  const done = seats.filter(captured).length;
  const host = (() => { try { return new URL(url).host; } catch { return ""; } })();

  return (
    <div className="ex-board po cc">
      {str(config.prompt) ? <div className="ex-intro">{str(config.prompt)}</div> : null}
      <section className="cc-stage" aria-label="The council">
        <div className="cc-stagehead">
          <span className="ex-mono">The council · click a seat to open its agent</span>
          <span className="cc-count"><b>{done}</b> of {seats.length} findings captured</span>
        </div>
        <svg viewBox="0 0 1000 420" className="cc-svg" role="img" aria-label="Start feeds three Risk Officers in parallel; each feeds the Supervisor">
          <defs>
            <marker id="cc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7B41FF" /></marker>
          </defs>
          {officers.map((s) => {
            const [x, y] = AT[s.id] ?? [0, 0];
            const on = lit(s.id);
            return (
              <g key={s.id}>
                <path className={`cc-wire${on ? " live" : ""}`} d={`M ${AT.start![0] + 95} ${AT.start![1]} C 290 ${AT.start![1]}, 290 ${y}, ${x - 131} ${y}`} markerEnd="url(#cc-arrow)" />
                <path className={`cc-wire${on && (lit("sup")) ? " live" : ""}`} d={`M ${x + 131} ${y} C 670 ${y}, 670 ${AT.sup![1]}, ${AT.sup![0] - 131} ${AT.sup![1]}`} markerEnd="url(#cc-arrow)" />
              </g>
            );
          })}
          {[{ id: "start", name: "Start", lens: "The shared proposal", color: "#16201F" } as Seat, ...seats].map((s) => {
            const [x, y] = AT[s.id] ?? [0, 0], w = s.id === "start" ? 190 : 262;
            const on = sel === s.id || (sel === "council" && s.id !== "start");
            return (
              <g key={s.id} className={`cc-node${sel === s.id ? " on" : ""}${s.id !== "start" && captured(s) ? " done" : ""}`} transform={`translate(${x - w / 2} ${y - 48})`} role="button" tabIndex={0} aria-pressed={sel === s.id} aria-label={`${s.name}: ${s.lens}`} onClick={() => setSel(s.id)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSel(s.id))} style={{ ["--c" as string]: s.color }}>
                <rect width={w} height="96" rx="16" className="cc-card" />
                <rect width={w} height="6" rx="3" fill={s.color} />
                <circle cx="26" cy="34" r="11" fill={s.color} opacity={on ? 1 : 0.85} />
                <text x="26" y="39" textAnchor="middle" className="cc-ico">{s.id === "start" ? "▶" : s.id === "sup" ? "★" : "✦"}</text>
                <text x="46" y="31" className="cc-kind">{s.id === "start" ? "START" : "AGENT"}</text>
                <text x="46" y="52" className="cc-name" {...(s.name.length > 24 ? { textLength: w - 62, lengthAdjust: "spacingAndGlyphs" } : {})}>{s.name}</text>
                <text x="18" y="78" className="cc-lens">{s.lens.length > 29 ? `${s.lens.slice(0, 28).trimEnd()}…` : s.lens}</text>
                {s.id !== "start" ? <circle cx={w - 18} cy="22" r="7" className={`cc-dot${captured(s) ? " done" : lit(s.id) ? " live" : ""}`} /> : null}
              </g>
            );
          })}
        </svg>
        <div className="cc-legend"><span><i className="cc-dot live" /> agent linked</span><span><i className="cc-dot done" /> findings captured</span><button className={`cc-whole${sel === "council" ? " on" : ""}`} onClick={() => setSel("council")}>Run the whole council</button></div>
      </section>

      <div className="cc-room">
        <section className={`cc-window${focus ? " focus" : ""}`} aria-label="Flowise window">
          <header className="cc-bar">
            <span className="cc-lights" aria-hidden><i /><i /><i /></span>
            <span className="cc-tab" style={{ ["--c" as string]: seat?.color ?? "#7B41FF" }}>{sel === "council" || sel === "start" ? "Risk Council · whole flow" : seat?.name}</span>
            <span className="cc-url" title={url}>{url ? <><b>🔒 {host}</b>{url.replace(/^https:\/\/[^/]+/, "")}</> : "No agent linked yet"}</span>
            <span className="cc-tools">
              {url ? <button aria-label="Reload" title="Reload" onClick={() => setGen(gen + 1)}>↻</button> : null}
              {url ? <a href={url} target="_blank" rel="noreferrer noopener" title="Open in a new tab" aria-label="Open in a new tab">↗</a> : null}
              <button aria-label={focus ? "Leave focus mode" : "Focus mode"} title={focus ? "Leave focus mode (Esc)" : "Focus mode"} onClick={() => setFocus(!focus)}>{focus ? "⤡" : "⤢"}</button>
            </span>
          </header>
          {url && isLink(url) ? (
            <iframe key={`${url}:${gen}`} className="cc-frame" src={url} title={`Flowise · ${seat?.name ?? "Risk Council"}`} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" referrerPolicy="no-referrer" allow="clipboard-write" />
          ) : (
            <div className="cc-empty">
              <div className="cc-orbit" aria-hidden>{seats.map((s, i) => (<i key={s.id} style={{ ["--c" as string]: s.color, ["--i" as string]: i }} />))}</div>
              <b>Bring the council in</b>
              <ol>
                <li>Build the flow in Flowise with the prompts on this page.</li>
                <li>Open it, choose <b>Share Chatbot</b> and turn on <b>Make Public</b>.</li>
                <li>Paste the link below: the agent opens right here, for the whole table.</li>
              </ol>
            </div>
          )}
          <footer className="cc-link">
            <label>
              <span className="ex-mono">Council chatbot link · the whole flow, for every seat</span>
              <Box k="link:council" st={st} op={op} readOnly={readOnly} rows={1} hint="https://flowise.trainyard.app/chatbot/…" label="Public Flowise chatbot link of the council" />
            </label>
            {seat ? (
              own || solo ? (
                <label>
                  <span className="ex-mono">{seat.name} · its own link, to test it alone</span>
                  <Box k={`link:${seat.id}`} st={st} op={op} readOnly={readOnly} rows={1} hint="https://flowise.trainyard.app/chatbot/…" label={`Public Flowise chatbot link of the ${seat.name}`} />
                </label>
              ) : !readOnly ? <button className="cc-solo" onClick={() => setSolo(true)}>+ Test the {seat.name} alone with its own chatbot</button> : null
            ) : null}
            {seat && !own && council ? <small>This seat shows the whole council.</small> : null}
            {url && !isLink(url) ? <small className="cc-warn">The link must start with https://</small> : null}
            {url && isLink(url) ? <small>Blank window? The Flowise server must allow being shown inside other sites; the ↗ button always works.</small> : null}
          </footer>
        </section>

        <aside className="cc-side" key={sel}>
          {sel === "start" || sel === "council" ? (
            <>
              <span className="ex-mono">{sel === "start" ? "Start · the shared input" : "The whole council"}</span>
              <h3>{sel === "start" ? "One proposal, three lenses" : "Run the full council for a unified Council Verdict"}</h3>
              <p className="cc-p">Send the same proposal through the Start node so each branch reviews identical facts. The lens should change, not the proposal.</p>
              {proposal ? <div className="cc-prompt"><header><b>Proposal to pass to the agents</b><Copy text={proposal} label="Copy proposal" /></header><pre>{proposal}</pre></div> : null}
              {scenario ? <details className="cc-prompt"><summary><b>Background: the TalentSignal scenario</b></summary><Copy text={scenario} label="Copy scenario" /><pre>{scenario}</pre></details> : null}
              <div className="cc-mini">
                {seats.map((s) => (<button key={s.id} style={{ ["--c" as string]: s.color }} className={captured(s) ? "done" : ""} onClick={() => setSel(s.id)}><i />{s.name}<span>{captured(s) ? "captured" : "open"}</span></button>))}
              </div>
            </>
          ) : seat ? (
            <>
              <span className="ex-mono" style={{ color: seat.color }}>{seat.id === "sup" ? "Build step 2" : "Build step 1"} · {seat.name}</span>
              <h3>{seat.lens}</h3>
              {seat.prompt ? <div className="cc-prompt" style={{ ["--c" as string]: seat.color }}><header><b>System prompt</b><Copy text={seat.prompt} label="Copy prompt" /></header><pre>{seat.prompt}</pre></div> : null}
              <label className="cc-find">
                <span className="ex-mono">{seat.capture ?? "Findings"}</span>
                <Box k={`find:${seat.id}`} st={st} op={op} readOnly={readOnly} rows={seat.id === "sup" ? 9 : 7} hint={seat.id === "sup" ? "Paste the Supervisor’s complete Council Verdict." : `Paste the ${seat.name}’s complete review.`} label={seat.capture ?? "Findings"} />
              </label>
            </>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
