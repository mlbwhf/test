"use client";
// Planning poker as a table game: everyone picks a card in secret, a 3-2-1 countdown, the cards come
// up, the room counts what showed, and the spread decides what happens next. Agreement stamps the
// points on the story with a little celebration; a spread sends the lowest and the highest to talk,
// then the table plays again. The round itself stays on this screen; only the agreed points are saved.
import { useEffect, useState } from "react";

type Val = string | number;
export type PokerStory = { id: string; title: string; pts: number; est?: string };
type Props = {
  story: PokerStory | null;
  stories: PokerStory[];
  cards: Val[];
  hint: Record<string, string>;
  onSet: (v: Val) => void;
  onPick: (id: string) => void;
  readOnly?: boolean;
};

const INK = "#14123a", MUTE = "#5b5b6e", SUN = "#ffe14d", PINK = "#ff3d8f", MINT = "#5ff0e0";
/** A creature per card, from a mouse to a dinosaur: the size reads before the number does. */
const PET: Record<string, string> = { "?": "🤔", 1: "🐭", 2: "🐇", 3: "🦊", 5: "🐺", 8: "🐻", 13: "🦒", 21: "🐘", 40: "🐋", 100: "🦕", "∞": "✂️" };
const sized = (s: PokerStory) => !!s.est || s.pts > 0;
const num = (v: Val) => (typeof v === "number" ? v : NaN);

const CSS = `
@keyframes pkPop{0%{transform:scale(.2);opacity:0}40%{transform:scale(1.25);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes pkFlip{0%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}
@keyframes pkStamp{0%{transform:rotate(-14deg) scale(2.4);opacity:0}60%{transform:rotate(-8deg) scale(.92);opacity:1}100%{transform:rotate(-8deg) scale(1);opacity:1}}
@keyframes pkBit{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
@keyframes pkWiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
.pk-card{transition:transform .15s}
.pk-card:hover{transform:translateY(-6px) rotate(0)!important}
`;

export function PokerTable({ story, stories, cards, hint, onSet, onPick, readOnly }: Props) {
  const [phase, setPhase] = useState<"pick" | "count" | "tally" | "result">("pick");
  const [n, setN] = useState(3), [round, setRound] = useState(1);
  const [tally, setTally] = useState<Record<string, number>>({});
  // A new story starts a new game.
  useEffect(() => { setPhase("pick"); setRound(1); setTally({}); }, [story?.id]);
  useEffect(() => {
    if (phase !== "count") return;
    if (n === 0) { const t = window.setTimeout(() => setPhase("tally"), 650); return () => window.clearTimeout(t); }
    const t = window.setTimeout(() => setN(n - 1), 700);
    return () => window.clearTimeout(t);
  }, [phase, n]);

  const done = stories.filter(sized).length, next = stories.find((s) => !sized(s) && s.id !== story?.id);
  const shown = cards.filter((c) => (tally[String(c)] ?? 0) > 0), total = shown.reduce<number>((a, c) => a + (tally[String(c)] ?? 0), 0);
  const numeric = shown.filter((c) => !Number.isNaN(num(c))).sort((a, b) => num(a) - num(b));
  const lo = numeric[0], hi = numeric[numeric.length - 1];
  const top = [...shown].sort((a, b) => (tally[String(b)] ?? 0) - (tally[String(a)] ?? 0))[0];
  const agreed = shown.length === 1 && total >= 2 ? shown[0]! : null;
  const on = (v: Val) => !!story && (story.est === v || (!story.est && story.pts === v));
  const bump = (v: Val, d: number) => setTally((t) => ({ ...t, [String(v)]: Math.max(0, (t[String(v)] ?? 0) + d) }));
  const reveal = () => { setPhase("result"); if (agreed !== null) onSet(agreed); };
  const again = () => { setTally({}); setRound((r) => r + 1); setN(3); setPhase("count"); };
  const play = () => { setTally({}); setN(3); setPhase("count"); };

  const gap = lo !== undefined && hi !== undefined && num(lo) > 0 ? num(hi) / num(lo) : 0;
  const talk = agreed !== null ? "" : shown.includes("?") ? "Someone needs more information: ask the Product Owner what done looks like." : shown.includes("∞") ? "Someone says it is too big: can the story be split?" : gap >= 4 ? "Far apart: someone knows something the others don't." : "Close. One more round should land it.";

  const card = (v: Val, i: number, mid: number, small = false) => (
    <button
      key={String(v)}
      className="pk-card"
      disabled={readOnly || !story}
      onClick={() => onSet(v)}
      title={hint[String(v)] ?? `${v} points`}
      style={{ width: small ? 38 : 42, height: small ? 56 : 62, margin: "0 -3px", border: `2px solid ${INK}`, borderRadius: 8, background: on(v) ? SUN : "#fff", color: INK, cursor: story ? "pointer" : "default", padding: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, transform: `rotate(${(i - mid) * 6}deg) translateY(${Math.abs(i - mid) ** 2 * 1.6 - (on(v) ? 12 : 0)}px)`, transformOrigin: "50% 130%", boxShadow: on(v) ? `0 0 0 3px ${PINK}` : "none" }}
    >
      <span style={{ fontSize: 13, lineHeight: 1 }} aria-hidden>{PET[String(v)]}</span>
      <b style={{ font: "800 16px 'Familjen Grotesk',sans-serif", lineHeight: 1 }}>{v}</b>
    </button>
  );

  const btn = (label: string, go: () => void, main = false, dis = false) => (
    <button onClick={go} disabled={dis} style={{ border: `2px solid ${INK}`, borderRadius: 999, background: main ? PINK : "#fff", color: main ? "#fff" : INK, font: "700 13px 'Familjen Grotesk',sans-serif", padding: "6px 12px", cursor: dis ? "default" : "pointer", opacity: dis ? 0.45 : 1 }}>{label}</button>
  );

  return (
    <div style={{ position: "relative" }}>
      <style>{CSS}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ font: "700 12px ui-monospace,Menlo,monospace", color: MUTE, letterSpacing: ".1em" }}>PLANNING POKER{phase !== "pick" ? ` · ROUND ${round}` : ""}</span>
        <span style={{ marginLeft: "auto", fontSize: 11.5, fontWeight: 700, color: MUTE }} title="Stories with a size">{done}/{stories.length} sized</span>
      </div>
      <div style={{ height: 6, borderRadius: 99, background: "#ecebf5", margin: "6px 0 8px", overflow: "hidden" }} aria-hidden>
        <i style={{ display: "block", height: "100%", width: `${stories.length ? (done * 100) / stories.length : 0}%`, background: `linear-gradient(90deg,${MINT},${SUN})`, transition: "width .4s" }} />
      </div>

      {!story ? (
        <div style={{ textAlign: "center", padding: "10px 4px" }}>
          <div style={{ fontSize: 30, animation: "pkWiggle 1.6s ease-in-out infinite" }} aria-hidden>🃏</div>
          <div style={{ fontSize: 13, color: MUTE, margin: "6px 0 10px" }}>Click a story on the board to deal it to the table.</div>
          {next && !readOnly ? btn(`Deal “${next.title.slice(0, 28)}${next.title.length > 28 ? "…" : ""}”`, () => onPick(next.id), true) : null}
        </div>
      ) : (
        <>
          <div style={{ fontSize: 13, fontWeight: 700, color: INK, lineHeight: 1.3, marginBottom: 8 }}>
            {story.title}
            {sized(story) ? <span style={{ marginLeft: 6, fontSize: 11.5, fontWeight: 800, background: SUN, border: `1.5px solid ${INK}`, borderRadius: 6, padding: "0 5px" }}>{story.est || story.pts}{story.est ? "" : " pts"}</span> : null}
          </div>

          {phase === "pick" ? (
            <>
              <div style={{ display: "flex", flexDirection: "column", paddingTop: 6 }}>
                <div style={{ display: "flex", justifyContent: "center", padding: "0 0 4px" }}>{cards.slice(0, 6).map((v, i) => card(v, i, 2.5))}</div>
                <div style={{ display: "flex", justifyContent: "center", marginTop: -6 }}>{cards.slice(6).map((v, i) => card(v, i, 2))}</div>
              </div>
              <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 12, flexWrap: "wrap" }}>
                {!readOnly ? btn("▶ Play a round with the team", play, true) : null}
              </div>
              <div style={{ fontSize: 11.5, color: MUTE, textAlign: "center", marginTop: 6 }}>Sizing alone? Click a card. With the team: everyone picks in secret, then play.</div>
            </>
          ) : null}

          {phase === "count" ? (
            <div style={{ height: 150, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }} aria-live="polite">
              <div key={n} style={{ font: "800 64px 'Familjen Grotesk',sans-serif", color: n ? INK : PINK, animation: "pkPop .55s ease-out both" }}>{n || "Show!"}</div>
              <div style={{ fontSize: 12.5, color: MUTE }}>{n ? "Everyone holds a card, face down…" : "Cards up, all at once."}</div>
            </div>
          ) : null}

          {phase === "tally" ? (
            <>
              <div style={{ fontSize: 12.5, color: MUTE, marginBottom: 8 }}>Tap each card once for every person who showed it.</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(46px,1fr))", gap: 6, perspective: 600 }}>
                {cards.map((v, i) => {
                  const c = tally[String(v)] ?? 0;
                  return (
                    <div key={String(v)} style={{ position: "relative", animation: `pkFlip .35s ${i * 40}ms ease-out both` }}>
                      <button onClick={() => bump(v, 1)} title={`One more ${v}`} style={{ width: "100%", height: 56, border: `2px solid ${INK}`, borderRadius: 8, background: c ? SUN : "#fff", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 0, color: INK }}>
                        <span style={{ fontSize: 13 }} aria-hidden>{PET[String(v)]}</span>
                        <b style={{ font: "800 15px 'Familjen Grotesk',sans-serif" }}>{v}</b>
                      </button>
                      {c ? <button onClick={() => bump(v, -1)} title="One less" style={{ position: "absolute", top: -7, right: -6, minWidth: 20, height: 20, borderRadius: 99, border: `1.5px solid ${INK}`, background: PINK, color: "#fff", font: "800 11px ui-monospace,Menlo,monospace", cursor: "pointer", padding: "0 4px" }}>{c}</button> : null}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 10, flexWrap: "wrap" }}>
                {btn(total < 2 ? "Count at least two cards" : `Reveal the spread (${total} cards)`, reveal, true, total < 2)}
                {btn("Cancel", () => setPhase("pick"))}
              </div>
            </>
          ) : null}

          {phase === "result" ? (
            agreed !== null ? (
              <div style={{ position: "relative", textAlign: "center", padding: "10px 0 4px", overflow: "hidden" }}>
                {Array.from({ length: 18 }, (_, k) => (
                  <i key={k} aria-hidden style={{ position: "absolute", left: "50%", top: "45%", width: 8, height: 12, borderRadius: 2, background: [SUN, PINK, MINT, "#7fb7f0"][k % 4], ["--dx" as string]: `${Math.cos((k / 18) * 6.28) * (70 + (k % 3) * 25)}px`, ["--dy" as string]: `${Math.sin((k / 18) * 6.28) * (50 + (k % 4) * 15)}px`, ["--r" as string]: `${k * 40}deg`, animation: "pkBit .9s ease-out both" }} />
                ))}
                <div style={{ display: "inline-block", border: `3px solid ${PINK}`, color: PINK, borderRadius: 10, padding: "4px 14px", font: "800 28px 'Familjen Grotesk',sans-serif", animation: "pkStamp .5s ease-out both" }}>{PET[String(agreed)]} {agreed}{typeof agreed === "number" ? " pts" : ""}</div>
                <div style={{ fontSize: 13.5, fontWeight: 700, margin: "10px 0 2px" }}>Consensus in round {round}!</div>
                <div style={{ fontSize: 12.5, color: MUTE }}>{typeof agreed === "number" ? "Stamped on the story." : hint[String(agreed)]}</div>
                <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 10, flexWrap: "wrap" }}>
                  {next ? btn("Next story →", () => onPick(next.id), true) : <span style={{ fontSize: 12.5, fontWeight: 700 }}>Every story is sized. 🚂</span>}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "center", marginBottom: 8 }}>
                  {shown.map((v) => {
                    const edge = v === lo || v === hi || v === "?" || v === "∞";
                    return (
                      <span key={String(v)} style={{ border: `2px solid ${INK}`, borderRadius: 8, background: edge ? SUN : "#fff", padding: "3px 7px", font: "800 14px 'Familjen Grotesk',sans-serif", boxShadow: edge ? `0 0 0 2px ${PINK}` : "none" }}>
                        {PET[String(v)]} {v}<sup style={{ fontSize: 10, marginLeft: 2, color: MUTE }}>×{tally[String(v)]}</sup>
                      </span>
                    );
                  })}
                </div>
                {lo !== undefined && hi !== undefined && lo !== hi ? (
                  <div style={{ fontSize: 13, fontWeight: 700, textAlign: "center" }}>🎤 Lowest ({lo}) and highest ({hi}): tell the table why.</div>
                ) : null}
                <div style={{ fontSize: 12.5, color: MUTE, textAlign: "center", margin: "4px 0 10px" }}>{talk}</div>
                <div style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap" }}>
                  {btn(`↻ Round ${round + 1}`, again, round < 3)}
                  {top !== undefined ? btn(`${round >= 3 ? "Agree on" : "Take the most common:"} ${top}`, () => { onSet(top); setTally({ [String(top)]: total }); }, round >= 3) : null}
                </div>
                {round >= 3 ? <div style={{ fontSize: 11.5, color: MUTE, textAlign: "center", marginTop: 6 }}>Three rounds in: settle it and keep the train moving.</div> : null}
              </div>
            )
          ) : null}
        </>
      )}
    </div>
  );
}
