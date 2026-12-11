"use client";

// Implementing SAFe 8-8, Advocating the change: after the storyboard, the group finalizes the
// research behind each frame (the evidence and where it comes from), then tells its story as a
// presentation built from the storyboard: a title slide for the audience, one slide per frame
// with its evidence, and the ask last, with a three-minute clock. Arrow keys or a click move on;
// Esc closes. The story is the lpm pitch record (studio-model-lpm.ts).

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface Frame { k: string; q: string; c: string; v: string; ev: string; src: string }
interface Story { title: string; setTitle: (v: string) => void; ctx: string; aud: string; frames: Frame[]; setEv: (k: string, f: "ev" | "src", v: string) => void; readOnly: boolean }

const LIMIT = 180;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function LpmStory({ v, time }: { v: Story; time: string }) {
  const [on, setOn] = useState(false);
  const [i, setI] = useState(0);
  const [sec, setSec] = useState(0);
  const [run, setRun] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const slides = 1 + v.frames.length;
  const backed = v.frames.filter((f) => f.ev.trim()).length;
  const ready = v.frames.filter((f) => f.v.trim()).length;
  const go = useCallback((d: number) => setI((x) => Math.max(0, Math.min(slides - 1, x + d))), [slides]);
  const close = useCallback(() => {
    setOn(false);
    setRun(false);
    if (typeof document !== "undefined" && document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!run) return;
    const t = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [run]);
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => {
      const nav = ["ArrowRight", "ArrowLeft", " ", "PageDown", "PageUp", "Escape"].includes(e.key);
      if (!nav) return;
      // The class board also listens for arrow keys; keep them inside the presentation.
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") (e.preventDefault(), go(1));
      if (e.key === "ArrowLeft" || e.key === "PageUp") (e.preventDefault(), go(-1));
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [on, go, close]);

  const start = () => {
    setI(0);
    setSec(0);
    setRun(true);
    setOn(true);
    window.setTimeout(() => void box.current?.requestFullscreen?.().catch(() => undefined), 0);
  };
  const f = i > 0 ? v.frames[i - 1] : null;
  const last = i === slides - 1;

  return (
    <div className="story">
      <section className="story-research">
        <div className="story-h">
          <span className="story-n">4</span>
          <b>Finalize your research</b>
          <span>Back each frame with evidence: a number, a fact, a quote from your context, and where it comes from. Evidence turns an opinion into a case.</span>
        </div>
        <div className="story-rows">
          {v.frames.map((fr, n) => (
            <div key={fr.k} className="story-row" style={{ ["--c" as string]: fr.c }}>
              <span className="story-q">
                <i>{n + 1}</i>
                {fr.q}
              </span>
              <input key={`ev${fr.k}|${fr.ev}`} defaultValue={fr.ev} disabled={v.readOnly} placeholder="Evidence: e.g. releases take 9 months; 40% of features unused" onBlur={(e) => e.target.value !== fr.ev && v.setEv(fr.k, "ev", e.target.value)} aria-label={`Evidence for frame ${n + 1}`} />
              <input key={`src${fr.k}|${fr.src}`} defaultValue={fr.src} disabled={v.readOnly} placeholder="Source: report, survey, metric…" onBlur={(e) => e.target.value !== fr.src && v.setEv(fr.k, "src", e.target.value)} aria-label={`Source for frame ${n + 1}`} className="src" />
              <span className={`story-dot${fr.ev.trim() ? " ok" : ""}`} aria-label={fr.ev.trim() ? "Backed by evidence" : "No evidence yet"}>
                {fr.ev.trim() ? "✓" : "○"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="story-tell">
        <div className="story-tell-l">
          <span className="story-k">5 · TELL YOUR STORY</span>
          <input className="story-title" key={`t|${v.title}`} defaultValue={v.title} disabled={v.readOnly} placeholder="Give your story a title, e.g. Why we need SAFe now" onBlur={(e) => e.target.value !== v.title && v.setTitle(e.target.value)} aria-label="Story title" />
          <span className="story-meta">
            {ready}/{v.frames.length} frames written · {backed}/{v.frames.length} backed by evidence · about {time} to say
          </span>
        </div>
        <button className="story-go" onClick={start} disabled={!ready}>
          ▶ Present the story
        </button>
      </section>

      {on && typeof document !== "undefined" ? createPortal(
        <div className="story-stage" ref={box} role="dialog" aria-modal="true" aria-label="Your story, presented">
          <div className="story-top">
            <span className="story-k">{v.aud ? `FOR ${v.aud.toUpperCase()}` : "YOUR STORY"}</span>
            <span className={`story-clock${sec > LIMIT ? " over" : sec >= LIMIT - 30 ? " near" : ""}`}>
              ⏱ {clock(sec)} / 3:00
              <button onClick={() => setRun((r) => !r)}>{run ? "Pause" : "Resume"}</button>
            </span>
            <button className="story-x" onClick={close} aria-label="Close the presentation">
              ✕
            </button>
          </div>
          <i className="story-bar" style={{ width: `${Math.min(100, (sec / LIMIT) * 100)}%` }} />
          <div className="story-slide" key={i} onClick={() => go(1)} style={f ? { ["--c" as string]: f.c } : undefined}>
            {!f ? (
              <div className="story-cover">
                <span className="story-k">ADVOCATING THE CHANGE</span>
                <h2>{v.title || "Why we need to change"}</h2>
                {v.ctx ? <p>{v.ctx}</p> : null}
              </div>
            ) : (
              <div className={`story-body${last ? " ask" : ""}`}>
                <span className="story-kicker">
                  <i>{i}</i> {f.q}
                </span>
                <p className="story-text">{f.v || "…"}</p>
                {f.ev ? (
                  <div className="story-ev">
                    <b>EVIDENCE</b>
                    <span>{f.ev}</span>
                    {f.src ? <small>Source: {f.src}</small> : null}
                  </div>
                ) : null}
              </div>
            )}
          </div>
          <div className="story-nav">
            <button onClick={() => go(-1)} disabled={i === 0} aria-label="Previous slide">
              ◂
            </button>
            <span className="story-dots">
              {Array.from({ length: slides }, (_, n) => (
                <i key={n} className={n === i ? "on" : ""} onClick={() => setI(n)} />
              ))}
            </span>
            <button onClick={() => go(1)} disabled={last} aria-label="Next slide">
              ▸
            </button>
          </div>
        </div>,
        document.body,
      ) : null}
    </div>
  );
}
