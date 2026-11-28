"use client";
/**
 * Narration for the class films: the browser's own speech voices read each scene aloud
 * (no audio files, nothing leaves the browser). Words light up as they are spoken.
 */
import { useEffect, useRef, useState } from "react";

const KEY = "trainyard.narrate";
const PREFER = ["Natural", "Neural", "Google US English", "Google UK English", "Samantha", "Daniel", "Karen", "Moira", "Aria", "Jenny", "Guy"];

function english(): SpeechSynthesisVoice[] {
  const all = window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  const score = (v: SpeechSynthesisVoice) => { const i = PREFER.findIndex((p) => v.name.includes(p)); return i < 0 ? 99 : i; };
  return all.sort((a, b) => score(a) - score(b));
}
/** A voice for a speaker: the narrator gets the best voice, each character a different one. */
function pick(voice: number): SpeechSynthesisVoice | null {
  const vs = english();
  if (!vs.length) return null;
  return vs[voice % Math.min(vs.length, 6)] ?? vs[0]!;
}

/** Sound on/off, remembered per browser. */
export function useNarrateOn(): [boolean, (v: boolean) => void] {
  const [on, setOn] = useState(true);
  useEffect(() => { try { if (localStorage.getItem(KEY) === "off") setOn(false); } catch { /* storage blocked */ } }, []);
  useEffect(() => { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.getVoices(); }, []);
  return [on, (v) => { setOn(v); try { localStorage.setItem(KEY, v ? "on" : "off"); } catch { /* storage blocked */ } if (!v && "speechSynthesis" in window) window.speechSynthesis.cancel(); }];
}

/**
 * Speaks `text` while `active`. Pausing stops at the current sentence; playing again resumes there.
 * Returns how far the voice has got (character index) and whether it has finished.
 */
export function useSpeech(text: string, active: boolean, voice = 0, pitch = 1) {
  const [idx, setIdx] = useState(0), [done, setDone] = useState(!text);
  const pos = useRef(0), doneRef = useRef(!text);
  const finish = () => { pos.current = text.length; doneRef.current = true; setIdx(text.length); setDone(true); };
  useEffect(() => { pos.current = 0; doneRef.current = !text; setIdx(0); setDone(!text); }, [text]);
  useEffect(() => {
    const ss = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
    if (!active || !text) return;
    if (!ss) { finish(); return; }
    if (pos.current >= text.length) { finish(); return; }
    let cancelled = false, watchdog = 0;
    const base = pos.current, rest = text.slice(base);
    const parts = rest.match(/[^.!?;:]+[.!?;:]*["”’)]*\s*/g) ?? [rest];
    let off = base, k = 0;
    const next = () => {
      window.clearTimeout(watchdog);
      if (cancelled) return;
      if (k >= parts.length) return finish();
      const part = parts[k++]!, start = off, lead = part.length - part.trimStart().length;
      off += part.length;
      if (!part.trim()) return next();
      const u = new SpeechSynthesisUtterance(part.trim());
      const v = pick(voice);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-US";
      u.pitch = pitch; u.rate = 0.98;
      let ended = false;
      const end = () => { if (ended) return; ended = true; pos.current = off; setIdx(off); next(); };
      u.onstart = () => { pos.current = start; setIdx(start + lead); };
      u.onboundary = (e) => { if (!cancelled) setIdx(start + lead + e.charIndex + (e.charLength || 0)); };
      u.onend = end;
      u.onerror = () => { if (!cancelled) end(); };
      // Some browsers never fire onend (or have no voices); never let the film hang.
      watchdog = window.setTimeout(end, 2500 + part.length * 95);
      ss.speak(u);
    };
    ss.cancel();
    next();
    return () => { cancelled = true; window.clearTimeout(watchdog); ss.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, active, voice, pitch]);
  return { idx, done, doneRef };
}

/** Caption text with the spoken words lit. */
export function Spoken({ lines, idx, on }: { lines: string[]; idx: number; on: boolean }) {
  let off = 0;
  return (
    <>
      {lines.map((l, i) => {
        const start = off;
        off += l.length + 1;
        if (!on) return <p key={i} style={{ ["--i" as string]: i }}>{l}</p>;
        const words = l.split(/(\s+)/);
        let w = start;
        return (
          <p key={i} className="nr-line" style={{ ["--i" as string]: i }}>
            {words.map((x, j) => { const s = w; w += x.length; return /\s/.test(x) ? x : <span key={j} className={s < idx ? "nr-said" : ""}>{x}</span>; })}
          </p>
        );
      })}
    </>
  );
}

export function SoundButton({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return <button className="hb-nav nr-sound" aria-pressed={on} aria-label={on ? "Narration on — turn off" : "Narration off — turn on"} title={on ? "Narration on" : "Narration off"} onClick={() => set(!on)}>{on ? "🔊" : "🔇"}</button>;
}
