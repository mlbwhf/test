"use client";

// Leading SAFe lesson 4, Empathy mapping: the Empathy Map Canvas layout (Dave Gray, xplane.com):
// the goal on top (who, and what they need to do), a head in the middle that holds THINK and FEEL
// with Pains and Gains side by side, HEAR at the ear, SEE and SAY at the face, DO below.
// State comes from studio-model-lsa.ts (v.em3), the same stickies as before.

import { Fragment } from "react";

type Sticky = { t: string; del: () => void };
type Zone = { key: string; label: string; hint: string; list: Sticky[]; add: (e: React.KeyboardEvent<HTMLInputElement>) => void };
type Em = { who: string; saveWho: (e: React.FocusEvent<HTMLInputElement>) => void; readOnly: boolean; z: Record<string, Zone> };

/** Canvas numbering and titles, in the canvas's own words. */
const NUM: Record<string, [string, string]> = {
  who: ["1", "WHO are we empathizing with?"],
  goal: ["2", "What do they need to DO?"],
  see: ["3", "What do they SEE?"],
  say: ["4", "What do they SAY?"],
  does: ["5", "What do they DO?"],
  hear: ["6", "What do they HEAR?"],
  think: ["7", "What do they THINK and FEEL?"],
  pain: ["", "PAINS"],
  gain: ["", "GAINS"],
};

/** The hint as the canvas lists it: one question per line. */
const lines = (h: string) => h.split(/(?<=\?)\s+|(?<=\.)\s+/).filter(Boolean);

function Stickies({ z, ro, tone }: { z: Zone; ro: boolean; tone: string }) {
  return (
    <>
      {z.list.length ? (
        <div className="emc-stk">
          {z.list.map((s, i) => (
            <span key={i} className={`emc-note ${tone}`}>
              {s.t}
              {ro ? null : (
                <button onClick={s.del} aria-label={`Remove “${s.t}”`}>
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      ) : null}
      {ro ? null : <input className="emc-add" onKeyDown={z.add} placeholder="Add a sticky, press Enter" aria-label={`Add to ${NUM[z.key]?.[1] ?? z.label}`} />}
    </>
  );
}

function ZoneBox({ z, ro, area, tone = "y" }: { z: Zone; ro: boolean; area: string; tone?: string }) {
  const [n, title] = NUM[z.key] ?? ["", z.label];
  return (
    <section className={`emc-zone emc-${area}`}>
      <h4>
        {n ? <i>{n}</i> : null}
        {title}
      </h4>
      <ul className="emc-q">
        {lines(z.hint).map((q, i) => (
          <li key={i}>{q}</li>
        ))}
      </ul>
      <Stickies z={z} ro={ro} tone={tone} />
    </section>
  );
}

export function EmpathyCanvas({ v }: { v: { steps?: { n: string; t: string }[]; em3: Em } }) {
  const { z, readOnly: ro } = v.em3;
  return (
    <div className="emc">
      {v.steps?.length ? (
        <div className="emc-steps">
          {v.steps.map((s, i) => (
            <span key={i}>
              <b>{s.n}</b> {s.t}
            </span>
          ))}
        </div>
      ) : null}

      <header className="emc-head-row">
        <h3>Empathy Map Canvas</h3>
        <label>
          <span>Designed for</span>
          <input key={`who|${v.em3.who}`} defaultValue={v.em3.who} onBlur={v.em3.saveWho} disabled={ro} placeholder="The customer or user you chose" />
        </label>
      </header>

      <div className="emc-canvas">
        {/* The canvas lines: four diagonals to the head, the goal band on top, SEE and SAY split on the right. */}
        <svg className="emc-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="0,0 100,0 50,52" className="emc-band" />
          <line x1="0" y1="0" x2="50" y2="52" />
          <line x1="100" y1="0" x2="50" y2="52" />
          <line x1="0" y1="100" x2="50" y2="52" />
          <line x1="100" y1="100" x2="50" y2="52" />
          <line x1="50" y1="0" x2="50" y2="30" />
          <line x1="62" y1="55" x2="100" y2="55" />
        </svg>
        <span className="emc-goal">GOAL</span>

        <ZoneBox z={z.who!} ro={ro} area="who" tone="b" />
        <ZoneBox z={z.goal!} ro={ro} area="need" tone="g" />
        <ZoneBox z={z.hear!} ro={ro} area="hear" />
        <ZoneBox z={z.see!} ro={ro} area="see" />
        <ZoneBox z={z.say!} ro={ro} area="say" />
        <ZoneBox z={z.does!} ro={ro} area="does" />

        <div className="emc-headwrap">
          <div className="emc-ear" aria-hidden="true" />
          <div className="emc-skull">
            <h4>
              <i>7</i>
              {NUM.think![1]}
            </h4>
            <div className="emc-pg">
              {(["pain", "gain"] as const).map((k) => (
                <Fragment key={k}>
                  <div className={`emc-half emc-${k}`}>
                    <b>{NUM[k]![1]}</b>
                    <span>{z[k]!.hint}</span>
                    <Stickies z={z[k]!} ro={ro} tone={k === "pain" ? "p" : "g"} />
                  </div>
                </Fragment>
              ))}
            </div>
            <div className="emc-other">
              <span>{z.think!.hint}</span>
              <Stickies z={z.think!} ro={ro} tone="y" />
            </div>
            <span className="emc-eye" aria-hidden="true" />
          </div>
          <svg className="emc-face" viewBox="0 0 70 120" aria-hidden="true">
            <path d="M2 8 L 26 46 L 52 70 L 22 70 L 20 84 L 0 92 L 40 104 L 2 118" />
          </svg>
        </div>
      </div>
      <p className="emc-credit">
        Layout after the Empathy Map Canvas by Dave Gray, xplane.com (2017), <a href="https://gamestorming.com/empathy-map/" target="_blank" rel="noreferrer">gamestorming.com/empathy-map</a>.
      </p>
    </div>
  );
}
