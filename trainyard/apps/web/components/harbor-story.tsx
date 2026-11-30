"use client";

// Harbor Mobile as short films (AI-Native Value Architect, lesson 3). "Meet Harbor Mobile" plays the
// orientation; each play (Inventory, Activate, Optimize, Centralize) opens on its animated picture,
// then the team's conversation plays line by line, the speaker lit up beside their words. Wording is
// the course's own (core harbor-mobile.ts). "Read it together" shows the whole script for tables
// that assign the five roles.

import { useEffect, useMemo, useState } from "react";
import { HARBOR_ORIENTATION as O, HARBOR_PEOPLE as P, HARBOR_PLAYS, type HarborSpeaker } from "@trainyard/core";
import { ValueMaxBoard } from "@/components/value-max";
import { Presenter, registerNarration, primeSpeech, SoundButton, Spoken, useNarrateOn, useSpeech } from "@/components/narrator";

/** A distinct voice and pitch for each character; the narrator reads the scenes. */
const VOICE: Record<HarborSpeaker, [number, number]> = { you: [0, 1], nia: [1, 1.12], mateo: [2, 0.9], priya: [3, 1.05], owen: [4, 0.85] };

type St = Record<string, unknown>;
type Op = (change: { key: string; op: "set"; value: unknown }) => void;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const TEAM: HarborSpeaker[] = ["nia", "mateo", "priya", "owen"];
const MOVE_C: Record<string, string> = { inventory: "#288C89", activate: "#7B41FF", optimize: "#B77231", centralize: "#027FC3" };

function Face({ who, size = 44, lit }: { who: HarborSpeaker; size?: number; lit?: boolean }) {
  const p = P[who];
  return who === "you" ? (
    <span className={`hb-face you${lit ? " lit" : ""}`} style={{ width: size, height: size, ["--pc" as string]: p.color }} aria-hidden><i>You</i></span>
  ) : (
    <span className={`hb-face${lit ? " lit" : ""}`} style={{ width: size, height: size, ["--pc" as string]: p.color }} aria-hidden>
      <img src={`/courses/aiva/harbor/${who}.webp`} alt="" width={size} height={size} />
    </span>
  );
}

// ---- pictures: what each scene does to the work --------------------------------------------------
const PILE = ["★★☆☆☆", "Crashes at checkout", "Survey: too slow", "Ticket #4821", "Love it!", "Billing wrong"];
function Picture({ id }: { id: string }) {
  const n = Array.from({ length: 18 }, (_, i) => i);
  if (id === "intro") return (
    <>
      <div className="hb-pile" aria-hidden>{n.map((i) => (<i key={i} style={{ ["--i" as string]: i, ["--x" as string]: `${(i * 37) % 70}%` }}>{PILE[i % 6]}</i>))}</div>
      <div className="hb-counter"><b>~5,000</b><span>comments each cycle</span><em>⏱ weeks</em></div>
    </>
  );
  if (id === "role") return (
    <div className="hb-chain">
      <Face who="you" size={84} lit />
      <ol>{O.steps.map((s, i) => (<li key={s} style={{ ["--i" as string]: i }}><b>{i + 1}</b>{s}</li>))}</ol>
    </div>
  );
  if (id === "workflow") return (
    <div className="hb-flowline">
      {[["Reviews · surveys · tickets · app stores", "~5,000 comments"], ["Analysts read and categorize", "by hand"], ["Recurring themes", "consolidated"], ["Product and Support", "decide what to fix"]].map(([a, b], i) => (
        <div key={a} className="hb-fstep" style={{ ["--i" as string]: i }}><b>{a}</b><small>{b}</small></div>
      ))}
    </div>
  );
  if (id === "problem") return (
    <div className="hb-problems">{O.problem.map((p, i) => (<div key={p} style={{ ["--i" as string]: i }}><i>!</i>{p}</div>))}</div>
  );
  if (id === "team") return (
    <div className="hb-team">{TEAM.map((w, i) => (<div key={w} style={{ ["--i" as string]: i, ["--pc" as string]: P[w].color }}><Face who={w} size={96} /><b>{P[w].full}</b><small>{P[w].role}</small></div>))}</div>
  );
  if (id === "read") return (
    <div className="hb-reads">
      <div style={{ ["--i" as string]: 0 }}><b>{O.readTitle}</b><span>{O.read}</span></div>
      <div style={{ ["--i" as string]: 1 }}><b>{O.smallTitle}</b><span>{O.small}</span></div>
    </div>
  );
  if (id === "inventory") return (
    <div className="hb-inv">
      {[["Feedback", "in the data warehouse"], ["Tools", "Insight Hub"], ["Licenses", "paid for, unused features"], ["Expertise", "Support · Product · analysts"], ["Ways of working", "approved tools, data rules"]].map(([a, b], i) => (
        <div key={a} style={{ ["--i" as string]: i }}><b>{a}</b><small>{b}</small><i>✓</i></div>
      ))}
    </div>
  );
  if (id === "activate") return (
    <div className="hb-act">
      <div className="hb-switch" aria-hidden><span>Insight Hub</span><i><b /></i><em>theme clustering · summaries · ranking · sentiment</em></div>
      <div className="hb-cluster" aria-hidden>
        {n.slice(0, 16).map((i) => (<i key={i} style={{ ["--i" as string]: i, ["--t" as string]: i % 4, ["--sx" as string]: `${(i * 53) % 90}%`, ["--sy" as string]: `${(i * 29) % 70 + 20}%` }} />))}
        {["Theme A", "Theme B", "Theme C", "Theme D"].map((t, k) => (<span key={t} className="hb-theme" style={{ ["--t" as string]: k }}>{t}</span>))}
      </div>
    </div>
  );
  if (id === "optimize") return (
    <div className="hb-split">
      <div className="hb-src">All comments</div>
      <svg viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden><path d="M0 80 C 120 80, 140 30, 300 30" /><path d="M0 80 C 120 80, 140 130, 300 130" /></svg>
      <div className="hb-path fast"><b>Efficient path</b><small>lower-cost model · batches · routine volume</small>{n.slice(0, 10).map((i) => (<i key={i} style={{ ["--i" as string]: i }} />))}</div>
      <div className="hb-path deep"><b>Deeper review</b><small>premium model · a person reviews</small>{n.slice(0, 3).map((i) => (<i key={i} style={{ ["--i" as string]: i * 3 }} />))}</div>
    </div>
  );
  return (
    <div className="hb-lib">
      <div className="hb-pack"><b>Tested prompt</b><b>Shared theme list</b><small>+ a note: when to use it, when a person reviews</small></div>
      <div className="hb-hub"><span>Approved AI asset library</span><small>owner: Priya</small></div>
      <div className="hb-reuse">{["Other product teams", "Regions"].map((t, i) => (<span key={t} style={{ ["--i" as string]: i }}>{t} reuse it</span>))}</div>
    </div>
  );
}

type Shot = { kind: "picture"; id: string; title: string; caption: string[]; secs: number } | { kind: "line"; who: HarborSpeaker; text: string; secs: number; n: number };
const ORIENT: Shot[] = [
  { kind: "picture", id: "intro", title: "Meet Harbor Mobile", caption: [O.intro], secs: 12 },
  { kind: "picture", id: "role", title: "Your role in the case · You — the Value Architect", caption: [P.you.about], secs: 12 },
  { kind: "picture", id: "workflow", title: `The workflow in scope · ${O.workflowTitle}`, caption: [O.workflow], secs: 12 },
  { kind: "picture", id: "problem", title: `The business problem today · ${O.problemTitle}`, caption: [], secs: 11 },
  { kind: "picture", id: "team", title: "Meet the Harbor Mobile team", caption: [O.teamNote], secs: 10 },
  { kind: "picture", id: "read", title: "How to read the example", caption: [], secs: 12 },
];

export function HarborStory({ config, st, op, readOnly }: { config: Record<string, unknown>; st: St; op: Op; readOnly: boolean }) {
  const only = str(config.only), play = HARBOR_PLAYS.find((x) => x.id === only);
  const shots: Shot[] = useMemo(() => (play ? [{ kind: "picture", id: play.id, title: play.picture, caption: [play.caption], secs: 6 } as Shot, ...play.lines.map(([who, text], n): Shot => ({ kind: "line", who, text, n, secs: Math.max(3, text.length * 0.055) }))] : ORIENT), [play]);
  const c = play ? MOVE_C[play.id]! : "#16201F";
  const [at, setAt] = useState(0), [playing, setPlaying] = useState(false), [t, setT] = useState(0), [script, setScript] = useState(false), [form, setForm] = useState(false);
  const shot = shots[Math.min(at, shots.length - 1)]!;
  const [sound, setSound] = useNarrateOn();
  const text = shot.kind === "line" ? shot.text : shot.id === "problem" ? "" : shot.caption.join(" ");
  const [vIdx, vPitch] = shot.kind === "line" ? VOICE[shot.who] : [0, 1];
  const sp = useSpeech(text, playing && sound && !script, shot.kind === "line" ? shot.who : "n", vIdx, vPitch);
  useEffect(() => registerNarration(shots.map((x): [string, string] => (x.kind === "line" ? [x.who, x.text] : ["n", x.id === "problem" ? "" : x.caption.join(" ")]))), [shots]);
  useEffect(() => {
    if (!playing) return;
    const start = Date.now() - t * 1000;
    const id = window.setInterval(() => {
      const el = (Date.now() - start) / 1000;
      if (el < shot.secs) return setT(el);
      if (sound && !sp.doneRef.current) return setT(shot.secs);
      if (at < shots.length - 1) { setAt(at + 1); setT(0); } else { setPlaying(false); setT(shot.secs); }
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, at, shots.length, sound]);
  const go = (n: number) => (setAt(Math.max(0, Math.min(shots.length - 1, n))), setT(0));
  const end = at === shots.length - 1 && t >= shot.secs;
  const lines = shots.filter((x): x is Extract<Shot, { kind: "line" }> => x.kind === "line");
  const speaking = shot.kind === "line" ? shot.who : null;
  const said = shot.kind === "line" ? (sound && (playing || sp.idx > 0) ? shot.text.slice(0, Math.max(1, sp.idx)) : shot.text.slice(0, Math.ceil(shot.text.length * Math.min(1, t / Math.max(1.2, shot.secs * 0.55))))) : "";
  const prog = (i: number, x: Shot) => (i < at ? 1 : i > at ? 0 : sound && text ? Math.min(t / x.secs, sp.idx / text.length) : Math.min(1, t / x.secs));
  const q = config.question as { title?: string; text: string } | undefined;
  const saved = str(st.answer);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);

  return (
    <div className="ex-board po hb">
      {play ? <div className="ex-intro">{play.means}</div> : null}
      <figure className="hb-film" style={{ ["--c" as string]: c }}>
        <header className="hb-head">
          <span className="ex-mono">{play ? `Harbor Mobile · ${play.title}` : "Worked example · Orientation"}</span>
          <h3>{shot.kind === "picture" ? shot.title : `Harbor Mobile conversation · ${play?.title.split(": ")[1] ?? ""}`}</h3>
          {play ? <button className="hb-script-btn" aria-pressed={script} onClick={() => (setScript(!script), setPlaying(false))}>{script ? "Back to the film" : "Read it together"}</button> : null}
        </header>
        {script && play ? (
          <div className="hb-script">
            <p className="hb-p">Read the conversation together or assign the five roles. Notice how the Value Architect asks the questions while the team supplies the answers.</p>
            {lines.map((l) => (<div key={l.n} className={`hb-sline${l.who === "you" ? " you" : ""}`} style={{ ["--pc" as string]: P[l.who].color }}><Face who={l.who} size={34} /><div><b>{P[l.who].name}</b><small>{P[l.who].role}</small><p>{l.text}</p></div></div>))}
          </div>
        ) : (
          <>
            {shot.kind === "picture" ? (
              <div className={`hb-stage hb-sc-${shot.id}`} key={`p:${at}`}><Picture id={shot.id} /><Presenter media={sp.media} className="actor pip" /></div>
            ) : (
              <div className={`hb-stage hb-sc-talk${sp.media ? " filmed" : ""}`} key="talk">
                {sp.media ? <Presenter key={`a:${shot.who}`} media={sp.media} className="actor" style={{ ["--pc" as string]: P[shot.who].color }} /> : null}
                <div className="hb-seats">{(["you", ...TEAM] as HarborSpeaker[]).map((w) => (<div key={w} className={`hb-seat${speaking === w ? " on" : ""}`} style={{ ["--pc" as string]: P[w].color }}><Face who={w} size={speaking === w ? (sp.media ? 54 : 92) : sp.media ? 40 : 62} lit={speaking === w} /><b>{P[w].name}</b><small>{P[w].role}</small></div>))}</div>
                <div className={`hb-bubble${speaking === "you" ? " you" : ""}`} key={`b:${at}`} style={{ ["--pc" as string]: P[shot.who].color }}>
                  <span className="ex-mono">{P[shot.who].name} · {P[shot.who].role}</span>
                  <p>{said}<i className="hb-caret" aria-hidden /></p>
                </div>
              </div>
            )}
            <figcaption className={`hb-cap${sound ? " nr" : ""}`} key={`c:${at}`}>
              {shot.kind === "picture" ? (shot.id === "problem" ? null : <Spoken lines={shot.caption} idx={sp.idx} on={sound && (playing || sp.idx > 0)} />) : <p className="hb-sr">{P[shot.who].name}: {shot.text}</p>}
            </figcaption>
            <div className="hb-controls">
              <button className="hb-nav" aria-label="Back" onClick={() => go(at - 1)} disabled={at === 0}>‹</button>
              <button className="hb-play-btn" aria-label={playing ? "Pause" : end ? "Replay" : "Play"} onClick={() => (sound && primeSpeech(), end ? (go(0), setPlaying(true)) : setPlaying(!playing))}>{playing ? "❚❚" : end ? "↺" : "▶"}</button>
              <button className="hb-nav" aria-label="Next" onClick={() => go(at + 1)} disabled={at === shots.length - 1}>›</button>
              <div className="hb-track">
                {shots.map((x, i) => (<button key={i} className={`${x.kind}${i === at ? " on" : i < at ? " past" : ""}`} style={{ ["--pc" as string]: x.kind === "line" ? P[x.who].color : c }} onClick={() => go(i)} aria-label={x.kind === "line" ? `${P[x.who].name}: line ${x.n + 1}` : x.title}><i style={{ width: `${prog(i, x) * 100}%` }} /></button>))}
              </div>
              <span className="hb-count">{at + 1}/{shots.length}</span>
              <SoundButton on={sound} set={setSound} problem={sp.problem} />
            </div>
          </>
        )}
      </figure>
      {play ? (
        <section className="hb-role" style={{ ["--c" as string]: c }}>
          <Face who="you" size={56} />
          <div><span className="ex-mono">Your role in this play</span><b>{play.roleTitle}</b><p>{play.role}</p></div>
        </section>
      ) : null}
      {q ? (
        <label className="hb-q" style={{ ["--c" as string]: c }}>
          {q.title ? <b>{q.title}</b> : null}
          <span>{q.text}</span>
          <textarea className="vm-in" rows={4} value={v} disabled={readOnly} placeholder="Your answer" aria-label={q.title ?? q.text} onChange={(e) => setV(e.target.value)} onBlur={() => v !== saved && op({ key: "answer", op: "set", value: v.trim() || null })} />
        </label>
      ) : null}
      {config.form ? (
        <section className="hb-form">
          <header>
            <div><span className="ex-mono">See the blank form</span><b>Value Maximization Form</b><p>Preview the blank form that Harbor Mobile’s completed example fills out across Inventory, Activate, Optimize, and Centralize. Use it later with a workflow from your own organization.</p></div>
            <button className="po-btn" aria-expanded={form} onClick={() => setForm(!form)}>{form ? "Close the form" : "Open the Value Maximization Form"}</button>
          </header>
          {form ? <ValueMaxBoard config={{}} st={st} op={op} readOnly={readOnly} /> : null}
        </section>
      ) : null}
      <div className="hb-people">{TEAM.map((w) => (<div key={w} style={{ ["--pc" as string]: P[w].color }}><Face who={w} size={48} /><span><b>{P[w].full}</b><small>{P[w].role}</small><em>{P[w].about}</em></span></div>))}</div>
    </div>
  );
}
