"use client";
/**
 * Narration for the class films: the browser's own speech voices read each scene aloud
 * (no audio files, nothing leaves the browser). Words light up as they are spoken.
 */
import type React from "react";
import { useEffect, useRef, useState } from "react";
import MANIFEST from "@/components/narration-manifest.json";
import VIDEOS from "@/components/narration-video.json";

/** FNV-1a over UTF-16 code units; tools/narration/generate.py computes the same key. */
export function narrationKey(who: string, text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return `${who}-${h.toString(16).padStart(8, "0")}`;
}
const RECORDED = MANIFEST as Record<string, number>;
/** Lines recorded as presenter video (VEED); these play as a talking head instead of audio only. */
const FILMED = VIDEOS as Record<string, number>;
/** Every line a film can say, collected so the narration can be recorded ahead of time. */
export function registerNarration(items: [string, string][]) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { __narr?: Record<string, [string, string]> };
  w.__narr ??= {};
  for (const [who, text] of items) if (text.trim()) w.__narr[narrationKey(who, text)] = [who, text];
}

/** Plays a recorded narration file; words light up in step with the audio. */
function useRecorded(file: string, len: number, active: boolean, video: boolean) {
  const [idx, setIdx] = useState(0), [done, setDone] = useState(!file), [problem, setProblem] = useState("");
  const [media, setMedia] = useState<HTMLMediaElement | null>(null);
  const doneRef = useRef(!file), audio = useRef<HTMLMediaElement | null>(null);
  useEffect(() => {
    doneRef.current = !file; setDone(!file); setIdx(0);
    if (!file) { audio.current = null; setMedia(null); return; }
    let a: HTMLMediaElement;
    if (video) {
      const v = document.createElement("video");
      v.playsInline = true; v.src = `/narration/${file}.mp4`; v.className = "nr-video";
      v.setAttribute("aria-hidden", "true");
      a = v;
    } else a = new Audio(`/narration/${file}.mp3`);
    a.preload = "auto";
    setMedia(video ? a : null);
    a.ontimeupdate = () => { if (a.duration) setIdx(Math.round((len * a.currentTime) / a.duration)); };
    a.onended = () => { doneRef.current = true; setDone(true); setIdx(len); };
    a.onerror = () => { doneRef.current = true; setDone(true); setIdx(len); setProblem("The narration file could not load."); };
    audio.current = a;
    return () => { a.pause(); a.removeAttribute("src"); a.load(); };
  }, [file, len, video]);
  useEffect(() => {
    const a = audio.current;
    if (!a || !file) return;
    if (active && !doneRef.current) {
      a.play().then(() => setProblem("")).catch(() => setProblem("The browser blocked the sound. Tap ▶ again."));
    } else a.pause();
  }, [active, file]);
  return { idx, done, doneRef, problem, media };
}

/** Where a presenter video shows: the hook owns the element, this places it on the page. */
export function Presenter({ media, className, style }: { media: HTMLMediaElement | null; className?: string; style?: React.CSSProperties }) {
  const box = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const b = box.current;
    if (!b || !media) return;
    b.appendChild(media);
    return () => { if (media.parentNode === b) b.removeChild(media); };
  }, [media]);
  return media ? <div ref={box} className={`nr-presenter ${className ?? ""}`} style={style}><i className="nr-spot" aria-hidden /></div> : null;
}

/**
 * Narration for one scene: the recorded voice when there is one, otherwise the browser's voice.
 * `who` picks the recorded voice ("n" narrator, or a character id).
 */
export function useSpeech(text: string, active: boolean, who = "n", voice = 0, pitch = 1) {
  const k = text ? narrationKey(who, text) : "";
  const video = !!k && FILMED[k] !== undefined;
  const file = k && (video || RECORDED[k] !== undefined) ? k : "";
  const rec = useRecorded(file, text.length, active && !!file, video);
  const live = useBrowserSpeech(file ? "" : text, active && !file, voice, pitch);
  return file ? rec : { ...live, media: null as HTMLMediaElement | null };
}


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

/**
 * Call inside a click (Play, Next, the sound button). Safari and Chrome only allow speech
 * that starts from a tap, so this speaks a silent word right away and unlocks the voice.
 */
export function primeSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const ss = window.speechSynthesis;
  try {
    ss.resume();
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0; u.lang = "en-US";
    ss.speak(u);
  } catch { /* no speech */ }
}
let lastProblem = "";
/** Why the voice did not play, if it did not ("" when it is fine). */
export const speechProblem = () => lastProblem;

/** Sound on/off, remembered per browser. */
export function useNarrateOn(): [boolean, (v: boolean) => void] {
  const [on, setOn] = useState(true);
  useEffect(() => { try { if (localStorage.getItem(KEY) === "off") setOn(false); } catch { /* storage blocked */ } }, []);
  useEffect(() => { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.getVoices(); }, []);
  return [on, (v) => { setOn(v); if (v) primeSpeech(); try { localStorage.setItem(KEY, v ? "on" : "off"); } catch { /* storage blocked */ } if (!v && "speechSynthesis" in window) window.speechSynthesis.cancel(); }];
}

/**
 * Speaks `text` while `active`. Pausing stops at the current sentence; playing again resumes there.
 * Returns how far the voice has got (character index) and whether it has finished.
 */
function useBrowserSpeech(text: string, active: boolean, voice = 0, pitch = 1) {
  const [idx, setIdx] = useState(0), [done, setDone] = useState(!text), [problem, setProblem] = useState("");
  const pos = useRef(0), doneRef = useRef(!text);
  const finish = () => { pos.current = text.length; doneRef.current = true; setIdx(text.length); setDone(true); };
  useEffect(() => { pos.current = 0; doneRef.current = !text; setIdx(0); setDone(!text); }, [text]);
  useEffect(() => {
    const ss = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
    if (!active || !text) return;
    if (!ss) { setProblem("This browser has no speech voice."); finish(); return; }
    if (pos.current >= text.length) { finish(); return; }
    let cancelled = false, watchdog = 0, heard = false, kick = 0;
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
      u.onstart = () => { heard = true; lastProblem = ""; setProblem(""); pos.current = start; setIdx(start + lead); };
      u.onboundary = (e) => { if (!cancelled) setIdx(start + lead + e.charIndex + (e.charLength || 0)); };
      u.onend = end;
      u.onerror = (e) => {
        if (cancelled) return;
        if (e.error === "not-allowed") { lastProblem = "The browser blocked the voice. Tap ▶ or 🔊 to allow it."; setProblem(lastProblem); }
        else if (e.error === "synthesis-unavailable" || e.error === "voice-unavailable" || e.error === "language-unavailable") { lastProblem = "No speech voice is installed in this browser."; setProblem(lastProblem); }
        end();
      };
      // Some browsers never fire onend (or have no voices); never let the film hang.
      watchdog = window.setTimeout(() => {
        if (!heard) { lastProblem = "No voice came through. Check the device volume, or try Chrome, Edge or Safari."; setProblem(lastProblem); }
        end();
      }, 2500 + part.length * 95);
      if (ss.paused) ss.resume();
      ss.speak(u);
    };
    if (ss.speaking || ss.pending) ss.cancel();
    kick = window.setTimeout(next, 120);
    return () => { cancelled = true; window.clearTimeout(watchdog); window.clearTimeout(kick); ss.cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, active, voice, pitch]);
  return { idx, done, doneRef, problem };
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

export function SoundButton({ on, set, problem }: { on: boolean; set: (v: boolean) => void; problem?: string }) {
  return <>{on && problem ? <span className="nr-problem" role="status">{problem}</span> : null}<button className="hb-nav nr-sound" aria-pressed={on} aria-label={on ? "Narration on — turn off" : "Narration off — turn on"} title={on ? "Narration on" : "Narration off"} onClick={() => set(!on)}>{on ? "🔊" : "🔇"}</button></>;
}
