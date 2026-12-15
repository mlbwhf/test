"use client";

// A short guided tour of an exercise board for first-time users: it opens by itself the first time
// someone sees the board (remembered in this browser), highlights each part of the board in turn
// and says what to do there. "How it works" opens it again at any time.

import { useEffect, useState } from "react";

export interface TourStep {
  /** The data-tour name of the part of the board to highlight. */
  target: string;
  title: string;
  text: string;
  /** A one-line example of what to do. */
  tryIt?: string;
}

const INK = "#0d1815";
const SANS = "'Helvetica Neue',Helvetica,Arial";
const seenKey = (id: string) => `trainyard.tour.${id}`;

export function BoardTour({ id, title, steps }: { id: string; title: string; steps: TourStep[] }) {
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    try {
      if (!localStorage.getItem(seenKey(id))) setAt(0);
    } catch {}
  }, [id]);

  // Highlight the part of the board the current step is about.
  useEffect(() => {
    if (at == null) return;
    const el = document.querySelector<HTMLElement>(`[data-tour-scope="${id}"] [data-tour="${steps[at]!.target}"]`);
    if (!el) return;
    const prev = { outline: el.style.outline, offset: el.style.outlineOffset, transition: el.style.transition };
    el.style.transition = "outline-color .2s";
    el.style.outline = "4px solid #ff7a1a";
    el.style.outlineOffset = "4px";
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return () => {
      el.style.outline = prev.outline;
      el.style.outlineOffset = prev.offset;
      el.style.transition = prev.transition;
    };
  }, [at, id, steps]);

  const close = () => {
    setAt(null);
    try {
      localStorage.setItem(seenKey(id), "1");
    } catch {}
  };

  if (at == null)
    return (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button onClick={() => setAt(0)} style={{ cursor: "pointer", padding: "5px 12px", borderRadius: 99, border: `2px solid ${INK}`, background: "#fff", font: `700 12px ${SANS}`, color: INK }}>
          ? How it works
        </button>
      </div>
    );

  const s = steps[at]!;
  const last = at === steps.length - 1;
  return (
    <div role="dialog" aria-label={`${title}: how it works`} style={{ position: "sticky", top: 8, zIndex: 20, display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap", background: INK, color: "#fff", borderRadius: 12, padding: "14px 16px", boxShadow: "4px 4px 0 #ff7a1a" }}>
      <div style={{ flex: "0 0 auto", width: 44, height: 44, borderRadius: 99, background: "#ff7a1a", display: "grid", placeItems: "center", font: "800 20px Syne" }}>{at + 1}</div>
      <div style={{ flex: "1 1 320px", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ font: "600 11px 'JetBrains Mono'", letterSpacing: ".1em", opacity: 0.75, textTransform: "uppercase" }}>
          {title} · how it works · {at + 1} of {steps.length}
        </span>
        <b style={{ font: "800 18px Syne" }}>{s.title}</b>
        <span style={{ font: `500 14px/1.45 ${SANS}` }}>{s.text}</span>
        {s.tryIt ? <span style={{ font: `500 13px/1.4 ${SANS}`, color: "#ffd37a" }}>Try it: {s.tryIt}</span> : null}
        <span style={{ display: "flex", gap: 5, marginTop: 6 }}>
          {steps.map((_, i) => (
            <button key={i} onClick={() => setAt(i)} aria-label={`Step ${i + 1}`} style={{ all: "unset", cursor: "pointer", width: i === at ? 22 : 8, height: 8, borderRadius: 99, background: i === at ? "#ff7a1a" : "#ffffff55", transition: "width .2s" }} />
          ))}
        </span>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", alignSelf: "center" }}>
        <button onClick={close} style={{ all: "unset", cursor: "pointer", font: `600 12px ${SANS}`, color: "#ffffffbb", textDecoration: "underline" }}>
          Skip
        </button>
        {at > 0 ? (
          <button onClick={() => setAt(at - 1)} style={{ cursor: "pointer", padding: "7px 14px", borderRadius: 8, border: "2px solid #fff", background: "transparent", color: "#fff", font: `700 13px ${SANS}` }}>
            Back
          </button>
        ) : null}
        <button onClick={() => (last ? close() : setAt(at + 1))} style={{ cursor: "pointer", padding: "7px 16px", borderRadius: 8, border: "2px solid #fff", background: "#ffd37a", color: INK, font: `800 13px ${SANS}` }}>
          {last ? "Start" : "Next"}
        </button>
      </div>
    </div>
  );
}
