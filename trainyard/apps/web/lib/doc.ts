"use client";

// A planning document (the roadmap, the OKR board, the planning room) kept whole on the server:
// loaded once, saved a moment after each change when it differs from what was last saved. The
// last writer wins, as on the prototype's shared storage; the server keeps one copy per workspace.

import { useCallback, useEffect, useRef, useState } from "react";
import { api, subscribe, type ApiFailure } from "@/lib/api";

/** A workspace document, or a class's own planning room: `planning-room:<boardId>`. */
export type DocKey = "roadmap" | "okr-board" | "planning-room" | `planning-room:${string}`;

/** JSON with keys in a fixed order, so two equal documents compare equal whatever built them. */
const canon = (v: unknown): string => JSON.stringify(v, (_k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x as object).sort().map((k) => [k, (x as Record<string, unknown>)[k]])) : x));

export interface DocHandle<T> {
  doc: T | null;
  loaded: boolean;
  /** Saves the whole document (the roadmap, the OKR board, a trainer setting the room up). */
  save: (doc: T) => void;
  /** Saves one team's slice of a planning room; the server merges it, so teams never overwrite each other. */
  saveSlice: (team: number, slice: Record<string, unknown>) => void;
  error: string | null;
  /** Counts up each time someone else's change arrived; pages take the new `doc` into their state then. */
  remote: number;
  /** True while the live stream is up (changes arrive at once); false means the page polls instead. */
  live: boolean;
}

/**
 * Light on the wire: the document is downloaded once, then every few seconds the page asks for its
 * revision stamp only (a few bytes) and downloads the document again just when it changed. Saves
 * go out at most once per 600 ms, and nothing is saved that equals what the server already has.
 */
export function useDoc<T extends object>(key: DocKey, { pollMs = 3000 }: { pollMs?: number } = {}): DocHandle<T> {
  const [doc, setDoc] = useState<T | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remote, setRemote] = useState(0);
  const [live, setLive] = useState(false);
  const last = useRef<string>("");
  const lastSlice = useRef<Record<number, string>>({});
  const rev = useRef<string | null>(null);
  // One pending save per target (the whole document, or one team's slice), so saves for several
  // teams in a row all go out instead of the last one cancelling the rest.
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const inflight = useRef(0);
  // A change notice that came while this page was saving or hidden: fetched as soon as it can be.
  const missed = useRef(false);
  // The poll, reachable from a save: after a slice is merged on the server the page fetches the
  // merged room at once, so what it compares against is what the server holds.
  const pollRef = useRef<(force?: boolean) => Promise<void>>(async () => undefined);
  useEffect(() => {
    let gone = false;
    api<{ doc: T | null; rev: string }>("GET", `/v1/docs/${encodeURIComponent(key)}`)
      .then((r) => {
        if (gone) return;
        last.current = canon(r.doc);
        rev.current = r.rev;
        setDoc(r.doc);
        setLoaded(true);
      })
      .catch((e: ApiFailure) => !gone && (setError(e.message), setLoaded(true)));
    // The poll: skipped while a save is pending or in flight (an edit in progress is already in the
    // page's state and on its way), and while this tab is hidden.
    const poll = async (force = false) => {
      if (gone || !rev.current) return;
      // Busy saving, or hidden: remember it, and fetch the moment the save lands or the tab is back.
      if (timers.current.size || inflight.current || (!force && document.visibilityState !== "visible")) { missed.current = true; return; }
      missed.current = false;
      try {
        const r = await api<{ rev: string; same?: boolean; doc?: T | null }>("GET", `/v1/docs/${encodeURIComponent(key)}?rev=${encodeURIComponent(rev.current)}`);
        if (gone || r.same) return;
        if (timers.current.size || inflight.current) { missed.current = true; return; }
        rev.current = r.rev;
        last.current = canon(r.doc ?? null);
        lastSlice.current = {};
        setDoc(r.doc ?? null);
        setRemote((n) => n + 1);
      } catch {
        /* offline for a moment: try again on the next tick */
      }
    };
    // Live push: a change notice fetches at once; the poll runs only while no stream is up.
    let streaming = false;
    const stop = pollMs > 0 ? subscribe(`/v1/docs/${encodeURIComponent(key)}/events`, () => void poll(), (on) => ((streaming = on), setLive(on))) : () => undefined;
    // While a stream is up the poll is only a safety net, every 9 s (a few bytes), for a notice that was lost.
    let tick = 0;
    pollRef.current = poll;
    const id = pollMs > 0 ? window.setInterval(() => (streaming && !missed.current && ++tick % Math.max(1, Math.round(9_000 / pollMs)) !== 0 ? undefined : void poll()), pollMs) : 0;
    // Back on this tab (or window): catch up at once on what changed while it was hidden.
    const back = () => void poll();
    if (pollMs > 0) (document.addEventListener("visibilitychange", back), window.addEventListener("focus", back));
    return () => {
      gone = true;
      stop();
      if (id) window.clearInterval(id);
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("focus", back);
    };
  }, [key, pollMs]);
  const put = useCallback(
    (target: string, body: unknown, after?: (r: { rev: string }) => void) => {
      const old = timers.current.get(target);
      if (old) clearTimeout(old);
      timers.current.set(target, setTimeout(() => {
        timers.current.delete(target);
        inflight.current += 1;
        api<{ rev: string }>("PUT", `/v1/docs/${encodeURIComponent(key)}`, body)
          .then((r) => (setError(null), after?.(r)), (e: ApiFailure) => setError(e.status === 403 ? "You can look, but only planners can change this page." : e.message))
          .finally(() => {
            inflight.current -= 1;
            if (!inflight.current && !timers.current.size) void pollRef.current(true);
          });
      }, 600));
    },
    [key],
  );
  const save = useCallback(
    (next: T) => {
      const text = canon(next);
      if (text === last.current) return;
      last.current = text;
      // The server now holds exactly this, so its new revision needs no download.
      // A whole save supersedes any slice still waiting.
      for (const [k, t] of timers.current) if (k !== "doc") (clearTimeout(t), timers.current.delete(k));
      put("doc", { doc: next }, (r) => ((rev.current = r.rev), setDoc(next)));
    },
    [put],
  );
  const saveSlice = useCallback(
    (team: number, slice: Record<string, unknown>) => {
      const text = canon(slice);
      if (text === lastSlice.current[team]) return;
      lastSlice.current[team] = text;
      // Merged on the server with the other teams' work: the next poll brings the whole room back.
      put(`team:${team}`, { team, slice });
    },
    [put],
  );
  return { doc, loaded, save, saveSlice, error, remote, live };
}

/** Reads another page's document once (the roadmap's epics on the OKR board, for instance). */
export function useDocOnce<T extends object>(key: DocKey): T | null | undefined {
  const [doc, setDoc] = useState<T | null | undefined>(undefined);
  useEffect(() => {
    let gone = false;
    api<{ doc: T | null }>("GET", `/v1/docs/${encodeURIComponent(key)}`).then((r) => !gone && setDoc(r.doc), () => !gone && setDoc(null));
    return () => {
      gone = true;
    };
  }, [key]);
  return doc;
}
