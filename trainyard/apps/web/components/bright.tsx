"use client";

// Brightside (AI-Native Value Architect, lesson 5), card by card as the class companion has them.
// One board, several parts (config.part); 5.1 and 5.2 share one state, so the Alignment Brief fills
// in as the group works: the roster notes, the room, the evidence, the entry point. Wording is the
// course's own (the companion and the Brightside Scenario Guide).

import { useEffect, useState, type ReactNode } from "react";
import type { StateOp } from "@trainyard/core";
import { Presenter, registerNarration, primeSpeech, SoundButton, Spoken, useNarrateOn, useSpeech } from "@/components/narrator";

type St = Record<string, unknown>;
type Op = (c: StateOp) => void;
type Row = Record<string, unknown> & { id: string };
const str = (v: unknown) => (typeof v === "string" ? v : "");
const rows = (st: St, k: string) => (Array.isArray(st[k]) ? (st[k] as Row[]) : []);
const IMG = (n: string) => `/courses/aiva/brightside/${n}.webp`;

export const BS_PEOPLE = [
  { id: "arthur", name: "Arthur", tag: "CEO · Executive sponsor", about: "Promised the board that customers would receive a real answer within one hour. He wants progress before the busy season.", c: "#0b3a6b" },
  { id: "jim", name: "Jim", tag: "COO · Decision Maker", about: "Makes the final production decision. He needs proof that the system is accurate, safe, and ready to operate.", c: "#2F4858" },
  { id: "ingrid", name: "Ingrid", tag: "Head of Customer Care · Champion", about: "Leads Customer Care and supports the idea. She sees the cost of slow replies, bad promises, and machine-like language.", c: "#6b2a6b" },
  { id: "jen", name: "Jen", tag: "CFO", about: "Checks the cost, expected savings, and whether the proposed value can actually be measured.", c: "#1b6338" },
  { id: "rosa", name: "Rosa", tag: "Legal counsel", about: "Advises on refund rules, customer promises, record keeping, and legal risk.", c: "#8a5a2b" },
  { id: "sam", name: "Sam", tag: "Experienced support agent", about: "Does the work every day. He knows where agents search for answers and where human review could become a reflex click.", c: "#a5481d" },
  { id: "lena", name: "Lena", tag: "Support team lead", about: "Leads the support team. She knows the workload, common escalations, and what reviewers actually check.", c: "#b78a12" },
  { id: "marco", name: "Marco", tag: "IT lead", about: "Knows the order system, the integration limits, and whether the help pages are current and reliable.", c: "#0b6b6b" },
  { id: "maya", name: "Maya", tag: "Social media and reviews", about: "Sees public complaints and reviews. She knows how one poor reply or screenshot can damage customer trust.", c: "#c2412d" },
  { id: "dee", name: "Dee", tag: "Returns desk specialist", about: "Sees why products are really returned and where written policy does not match what happens in practice.", c: "#3b4f8a" },
];
const EVIDENCE = [
  { tag: "CUSTOMER EXPERIENCE", title: "A customer waited three days", body: "A customer sent four messages over three days about one simple return. The final message said: “I just want to know if I can return this. Why is that hard?”", quote: "A customer, final message: “I just want to know if I can return this. Why is that hard?”" },
  { tag: "REPEATED WORK", title: "Twenty questions create most of the volume", body: "More than half of the support inbox comes from the same twenty questions. Agents keep searching for and rewriting the same answers.", quote: "More than half of the support inbox comes from the same twenty questions." },
  { tag: "TRUST IN THE SOURCE", title: "Agents do not trust the help pages", body: "“I know the answer is in the help pages somewhere. It’s faster to write it from memory.” — Sam, experienced support agent", quote: "Sam — “I know the answer is in the help pages somewhere. It’s faster to write it from memory.”" },
  { tag: "LEADERSHIP PROMISE", title: "Arthur promised a one-hour answer", body: "“Every customer gets a real answer within the hour.” — Arthur, CEO", quote: "Arthur — “Every customer gets a real answer within the hour.”" },
];
const SIGNALS: [string, string][] = [
  ["Past AI failures", "A past attempt still shapes what people believe is possible."],
  ["Competitive gaps", "A rival is faster, cheaper, or better at something customers notice."],
  ["Leadership pressure", "A leader has made a promise or set a deadline."],
  ["Customer expectations", "Customers expect speed or service the current process cannot provide."],
  ["Scale limitations", "Demand is growing, but the team or process cannot grow with it."],
  ["Unused assets", "Existing data, tools, or licenses are sitting idle."],
  ["Compliance multiplying", "Rules and reporting are growing faster than the people handling them."],
  ["Innovation windows", "New budget, technology, or organizational change makes action possible now."],
];
export const LENSES: [string, string][] = [["Operations", "how work gets done today"], ["Assets", "what exists but isn’t used"], ["Competitive", "where others move faster"], ["Mandates", "what leadership or regulation demands"]];
export const RELATIONS = ["Owns", "Informs", "Affected by", "Facilitates"];
const BLUEPRINT: [string, string][] = [
  ["Value Proposal", "What customer and business problem is worth solving, and how will Brightside recognize improvement?"],
  ["AI Solution", "What is the smallest credible version of the Inbox Assistant, and where must people remain in control?"],
  ["Data Strategy", "Which sources are current enough to use, who owns them, and what is outside the first boundary?"],
  ["Production Operations", "What changes when the demo meets busy-season volume, messy messages, outages, and changing policies?"],
  ["Risk & Compliance", "What could harm customers, employees, or Brightside, and what would make a safe yes possible?"],
  ["Viability", "What will the initiative really cost to build, operate, maintain, and adopt?"],
];
const BRIEF_CASE: [string, string][] = [
  ["Outcome", "Customers with common questions get a correct, human-sounding answer in under one hour—instead of up to two days—without hiring temporary staff every busy season."],
  ["Champion", "Ingrid — Head of Customer Care. She has seen the pain up close and wants it fixed."],
  ["Decision maker", "Jim — COO. Nothing reaches a customer on AI’s word alone until he trusts the numbers."],
  ["Value Architect", "You — this table."],
];
const SIX = ["What outcome are we trying to create?", "Who is the champion, the decision maker, and the Value Architect?", "What is in scope, out of scope, or not decided here?", "Who must participate LIVE, and who can contribute ASYNC?", "What evidence and signals matter?", "Where should the Blueprint conversation begin?"];

function Text({ k, st, op, readOnly, rows: r = 3, hint, label }: { k: string; st: St; op: Op; readOnly: boolean; rows?: number; hint?: string; label: string }) {
  const saved = str(st[k]);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return <textarea className="vm-in" rows={r} value={v} placeholder={hint} aria-label={label} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={() => v !== saved && op({ key: k, op: "set", value: v.trim() || null })} />;
}
function Add({ onAdd, hint, label }: { onAdd: (t: string) => void; hint: string; label: string }) {
  const [v, setV] = useState("");
  const go = () => v.trim() && (onAdd(v.trim()), setV(""));
  return <input className="vm-in" value={v} placeholder={hint} aria-label={label} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} onBlur={go} />;
}
const Face = ({ id, size = 64 }: { id: string; size?: number }) => <img className="bs-face" src={IMG(id)} alt="" width={size} height={size} style={{ width: size, height: size }} />;

// ---- a small film player: shots of picture + words ---------------------------------------------
type Shot = { title: string; secs: number; view: ReactNode; caption?: string[]; stop?: { ask: string; body: ReactNode; done?: boolean } };
/** An interactive video: shots play in turn; a shot with a stop pauses when it ends and asks the table something. */
function Film({ shots, label, color = "#0b6b6b" }: { shots: Shot[]; label: string; color?: string }) {
  const [at, setAt] = useState(0), [playing, setPlaying] = useState(false), [t, setT] = useState(0), [asking, setAsking] = useState(false);
  const s = shots[at]!;
  const [sound, setSound] = useNarrateOn();
  const said = (s.caption ?? []).join(" ");
  const sp = useSpeech(said, playing && sound, "n");
  const asked = useSpeech(asking && s.stop ? s.stop.ask : "", asking && sound, "n");
  void asked.idx;
  useEffect(() => registerNarration(shots.flatMap((x) => [["n", (x.caption ?? []).join(" ")], ["n", x.stop?.ask ?? ""]] as [string, string][])));
  useEffect(() => {
    if (!playing) return;
    const start = Date.now() - t * 1000;
    const id = window.setInterval(() => {
      const el = (Date.now() - start) / 1000;
      if (el < s.secs) return setT(el);
      if (sound && !sp.doneRef.current) return setT(s.secs);
      if (s.stop) { setPlaying(false); setT(s.secs); setAsking(true); return; }
      if (at < shots.length - 1) { setAt(at + 1); setT(0); } else { setPlaying(false); setT(s.secs); }
    }, 100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, at, sound]);
  const go = (n: number) => (setAt(Math.max(0, Math.min(shots.length - 1, n))), setT(0), setAsking(false));
  const prog = (i: number, x: Shot) => (i < at ? 1 : i > at ? 0 : sound && said ? Math.min(t / x.secs, said.length ? sp.idx / said.length : 1) : Math.min(1, t / x.secs));
  const next = () => (at < shots.length - 1 ? (go(at + 1), setPlaying(true)) : (setAsking(false), setPlaying(false)));
  const end = at === shots.length - 1 && t >= s.secs && !asking;
  const stops = shots.filter((x) => x.stop).length, answered = shots.filter((x) => x.stop?.done).length;
  return (
    <figure className="hb-film bs-film" style={{ ["--c" as string]: color }}>
      <header className="hb-head"><span className="ex-mono">{label}{stops ? ` · interactive · ${answered} of ${stops} answered` : ""}</span><h3>{s.title}</h3></header>
      <div className="hb-stage bs-stage" key={at}>
        {s.view}
        <Presenter media={asking ? asked.media : sp.media} className="actor pip" />
        {asking && s.stop ? (
          <div className="bs-stop" role="dialog" aria-label={s.stop.ask}>
            <span className="ex-mono">Your turn · the video waits for you</span>
            <b>{s.stop.ask}</b>
            <div className="bs-stopbody">{s.stop.body}</div>
            <div className="bs-stopacts"><button className="po-btn plain" onClick={() => (setAsking(false), setT(0), setPlaying(true))}>↺ Replay this part</button><button className="po-btn" onClick={() => (sound && primeSpeech(), next())}>{at < shots.length - 1 ? "Continue ▶" : "Done"}</button></div>
          </div>
        ) : null}
      </div>
      <figcaption className={`hb-cap${sound ? " nr" : ""}`} key={`c${at}`}><Spoken lines={s.caption ?? []} idx={sp.idx} on={sound && (playing || sp.idx > 0)} /></figcaption>
      <div className="hb-controls">
        <button className="hb-nav" aria-label="Back" onClick={() => go(at - 1)} disabled={at === 0}>‹</button>
        <button className="hb-play-btn" aria-label={playing ? "Pause" : end ? "Replay" : "Play"} onClick={() => (sound && primeSpeech(), end ? (go(0), setPlaying(true)) : asking ? next() : setPlaying(!playing))}>{playing ? "❚❚" : end ? "↺" : "▶"}</button>
        <button className="hb-nav" aria-label="Next" onClick={() => go(at + 1)} disabled={at === shots.length - 1}>›</button>
        <div className="hb-track">{shots.map((x, i) => (<button key={i} className={`picture${i === at ? " on" : ""}${x.stop ? " stopmark" : ""}${x.stop?.done ? " done" : ""}`} style={{ ["--pc" as string]: "#8accce" }} onClick={() => go(i)} aria-label={x.stop ? `${x.title} (asks you something)` : x.title}><i style={{ width: `${prog(i, x) * 100}%` }} /></button>))}</div>
        <span className="hb-count">{at + 1}/{shots.length}</span>
        <SoundButton on={sound} set={setSound} problem={sp.problem} />
      </div>
    </figure>
  );
}
/** One-tap choice inside a stop. */
function Choice({ k, st, op, readOnly, options }: { k: string; st: St; op: Op; readOnly: boolean; options: string[] }) {
  const v = str(st[k]);
  return <div className="bs-choice" role="radiogroup">{options.map((o) => (<button key={o} role="radio" aria-checked={v === o} disabled={readOnly} onClick={() => op({ key: k, op: "set", value: v === o ? null : o })}>{o}</button>))}</div>;
}
const Pic = ({ src, children }: { src: string; children?: ReactNode }) => (<><img className="bs-pic" src={IMG(src)} alt="" />{children}</>);

// ---- the parts ----------------------------------------------------------------------------------
function Meet({ st, op, readOnly }: { st: St; op: Op; readOnly: boolean }) {
  return (
    <Film label="Case entry · Brightside" shots={[
      { title: "You are Brightside’s Value Architect", secs: 12, view: <Pic src="store" />, caption: ["Brightside is an online home-goods retailer. You have been asked to help the company understand a customer-support problem and prepare the right people for a decision.", "Start with the situation as it is today. Do not design the solution yet. Your first job is to understand how the work happens, where customers and employees feel the pain, and what Brightside has already tried."] },
      { title: "Brightside today · Customer support is harder than it should be", secs: 13, view: <Pic src="today"><div className="bs-overlay bs-hops">{["Customer’s message", "Order system", "~40 help pages", "Previous replies"].map((h, i) => (<span key={h} style={{ ["--i" as string]: i }}>{h}</span>))}</div></Pic>, caption: ["Brightside’s support team answers questions about deliveries, returns, and refunds. To answer one email, an agent often moves between the customer’s message, the order system, about forty help pages, and previous replies.", "The same twenty questions make up more than half of the inbox. Even so, a simple return question can still take several messages and several days to resolve. The answer usually exists, but agents must find the right version and decide whether it is still current."] },
      { title: "Example: Which policy is current?", secs: 14, view: (
        <div className="bs-policy">
          <div className="bs-mail">“My lamp arrived damaged and I opened the box. Can I still return it, and who pays for shipping?”</div>
          <div className="bs-pages">
            <div className="old" style={{ ["--i" as string]: 0 }}><small>Help page · older</small><b>The customer pays for return shipping.</b><em>Owner: ?</em></div>
            <div className="new" style={{ ["--i" as string]: 1 }}><small>Help page · newer</small><b>Brightside covers shipping when an item arrives damaged.</b><em>Owner: ?</em></div>
          </div>
          <div className="bs-q">Which answer can Brightside stand behind?</div>
        </div>
      ), caption: ["An agent finds two help pages. Neither page clearly shows who owns the policy. The agent must work out which answer Brightside can stand behind."], stop: { ask: "Which answer would your table stand behind?", done: !!str(st["meet:policy"]), body: <Choice k="meet:policy" st={st} op={op} readOnly={readOnly} options={["The older page: the customer pays", "The newer page: Brightside covers it", "Neither yet: first find who owns the policy"]} /> } },
      { title: "Example: The bot that answered nothing", secs: 13, view: (
        <div className="bs-chat">
          <p className="cust" style={{ ["--i" as string]: 0 }}><b>Customer</b>“Tracking says my package was delivered, but it is not here. What should I do?”</p>
          <p className="bot" style={{ ["--i" as string]: 1 }}><b>Previous bot</b>“Thank you for contacting Brightside. Please review our shipping policy for more information.”</p>
          <p className="cust again" style={{ ["--i" as string]: 2 }}><b>Customer</b>… contacts Brightside again.</p>
        </div>
      ), caption: ["The customer still has no answer and must contact Brightside again. That is why the team does not trust automation simply because it responds quickly. Any new idea must help agents give better answers—not just send messages faster."], stop: { ask: "What must any new idea do that the old bot did not?", done: !!str(st["meet:bot"]), body: <Text k="meet:bot" st={st} op={op} readOnly={readOnly} rows={2} label="What a new idea must do differently" /> } },
      { title: "Three important facts", secs: 10, view: (
        <div className="bs-facts">{["The current workflow is fragmented", "A small group of questions creates much of the volume", "The team has good reason to distrust weak automation"].map((f, i) => (<div key={f} style={{ ["--i" as string]: i }}><b>{i + 1}</b>{f}</div>))}</div>
      ), caption: ["As the Value Architect, you now have three important facts. These facts will help you shape the Alignment Brief later."] },
    ]} />
  );
}

function Roster({ st, op, readOnly }: { st: St; op: Op; readOnly: boolean }) {
  const [sel, setSel] = useState<string | null>(null);
  const p = BS_PEOPLE.find((x) => x.id === sel);
  const noted = (id: string) => ["know", "own", "change"].filter((k) => str(st[`who:${id}:${k}`])).length;
  const key = (st["people:key"] && typeof st["people:key"] === "object" ? st["people:key"] : {}) as Record<string, boolean>;
  const shots: Shot[] = [
    ...BS_PEOPLE.map((x): Shot => ({ title: `${x.name} · ${x.tag}`, secs: 6.5, view: (<div className="bs-meet" style={{ ["--pc" as string]: x.c }}><Face id={x.id} size={170} /><div><span className="ex-mono">{x.tag}</span><b>{x.name}</b><p>{x.about}</p></div></div>) })),
    { title: "Who do you most need to understand?", secs: 3, view: (<div className="bs-crowd">{BS_PEOPLE.map((x, i) => (<span key={x.id} style={{ ["--i" as string]: i }}><Face id={x.id} size={74} /><small>{x.name}</small></span>))}</div>), stop: { ask: "Before the workshop, which three people does your table most need to understand?", done: Object.values(key).filter(Boolean).length >= 3, body: (
      <div className="bs-pickfaces">{BS_PEOPLE.map((x) => (<button key={x.id} aria-pressed={!!key[x.id]} disabled={readOnly || (!key[x.id] && Object.values(key).filter(Boolean).length >= 3)} onClick={() => op({ key: "people:key", op: "set", value: { ...key, [x.id]: !key[x.id] } })}><Face id={x.id} size={46} /><small>{x.name}</small></button>))}</div>
    ) } },
  ];
  return (
    <>
      <Film label="Case roster · Meet the People Behind the Decision" shots={shots} color="#6b2a6b" />
      <div className="bs-lede"><span className="ex-mono">Case roster</span><b>Meet the People Behind the Decision</b><p>Before you decide who belongs in the workshop, understand the people involved. Some know how the work happens. Some own a decision. Others will live with the result. As you read each profile, ask three simple questions: What do they know? What do they own? What would change for them?</p></div>
      <div className="bs-roster">
        {BS_PEOPLE.map((x, i) => (
          <button key={x.id} className={`bs-person${sel === x.id ? " on" : ""}${key[x.id] ? " key" : ""}`} style={{ ["--pc" as string]: x.c, ["--i" as string]: i }} onClick={() => setSel(sel === x.id ? null : x.id)} aria-pressed={sel === x.id}>
            <Face id={x.id} size={84} />
            <b>{x.name}</b><small>{x.tag}</small>
            <span className="bs-dots" aria-label={`${noted(x.id)} of 3 noted`}>{[0, 1, 2].map((k) => (<i key={k} className={k < noted(x.id) ? "on" : ""} />))}</span>
          </button>
        ))}
      </div>
      {p ? (
        <section className="bs-detail" key={p.id} style={{ ["--pc" as string]: p.c }}>
          <Face id={p.id} size={120} />
          <div className="bs-dbody">
            <span className="ex-mono">{p.tag}</span><h3>{p.name}</h3><p>{p.about}</p>
            <div className="bs-three">
              <label><b>What do they know?</b><Text k={`who:${p.id}:know`} st={st} op={op} readOnly={readOnly} rows={3} label={`What ${p.name} knows`} /></label>
              <label><b>What do they own?</b><Text k={`who:${p.id}:own`} st={st} op={op} readOnly={readOnly} rows={3} label={`What ${p.name} owns`} /></label>
              <label><b>What would change for them?</b><Text k={`who:${p.id}:change`} st={st} op={op} readOnly={readOnly} rows={3} label={`What would change for ${p.name}`} /></label>
            </div>
          </div>
        </section>
      ) : <p className="po-note" style={{ margin: 0 }}>Click a person to read their profile and note what they know, own, and would live with.</p>}
      <div className="bs-note"><b>Who you need to understand</b><p>You will use this roster later to decide who should join the workshop LIVE and who can contribute ASYNC. Not everyone needs to be in the room, but every important perspective needs a way into the work.</p></div>
    </>
  );
}

function Idea({ st, op, readOnly }: { st: St; op: Op; readOnly: boolean }) {
  return (
    <>
      <Film label="The proposed initiative" shots={[
        { title: "Brightside Is Considering an Inbox Assistant", secs: 14, view: (
          <Pic src="assistant"><div className="bs-overlay bs-steps">{["Customer email arrives", "Finds the order details", "Uses an approved help page", "Drafts a personal reply", "An agent reviews and decides"].map((h, i) => (<span key={h} style={{ ["--i" as string]: i }}><b>{i + 1}</b>{h}</span>))}</div></Pic>
        ), caption: ["The Inbox Assistant would read an incoming customer email, find the relevant order details, and use an approved help page to draft a personal reply. A support agent would review the draft and decide whether to send it."] },
        { title: "Version 1: what it could and could not do", secs: 12, view: (
          <div className="bs-v1">
            <div className="can"><b>Could</b>{["draft a reply", "show its source", "wait for human approval"].map((x, i) => (<span key={x} style={{ ["--i" as string]: i }}>✓ {x}</span>))}</div>
            <div className="cannot"><b>Could not</b>{["issue a refund", "change an order", "guess when information is missing", "send a reply on its own"].map((x, i) => (<span key={x} style={{ ["--i" as string]: i + 3 }}>✕ {x}</span>))}</div>
          </div>
        ), caption: ["The idea is to help agents spend less time searching and more time checking the facts, policy, promise, and tone."], stop: { ask: "Which limit still needs to be agreed before anyone builds this?", done: !!str(st["idea:limits"]), body: <Text k="idea:limits" st={st} op={op} readOnly={readOnly} rows={2} label="The limits that still need to be agreed" /> } },
        { title: "What Ingrid saw on Friday", secs: 15, view: (
          <Pic src="friday"><div className="bs-overlay bs-clock"><b>12:00</b><small>minutes for a clear two-line answer</small><div>{["Email", "Order record", "Help page 1", "Help page 2", "Help page 3", "Previous reply"].map((w, i) => (<span key={w} style={{ ["--i" as string]: i }}>{w}</span>))}</div></div></Pic>
        ), caption: ["On Friday, Ingrid sat beside Sam. To answer one simple return question, he opened the email, the order record, three help pages, and a previous reply. Twelve minutes later, he had written a clear two-line answer.", "Ingrid did not see a slow employee. She saw a capable employee working around scattered information. She also saw the risk: one outdated help page could become a company promise."] },
        { title: "“Customers don’t leave because the answer was no.”", secs: 9, view: (
          <div className="bs-quote"><Face id="ingrid" size={110} /><blockquote>“Customers don’t leave because the answer was no. They leave because it took two days and sounded like a machine.”<cite>Ingrid, Head of Customer Care</cite></blockquote></div>
        ), caption: ["That is why Ingrid is championing the idea. She wants to put trustworthy information in front of the person making the decision—not remove that person’s judgment."], stop: { ask: "In one line: what outcome do people actually want?", done: !!str(st["idea:outcome"]), body: <Text k="idea:outcome" st={st} op={op} readOnly={readOnly} rows={2} label="The outcome people want" /> } },
        { title: "Arthur made a promise; Jim owns the gate", secs: 15, view: (
          <Pic src="pressure"><div className="bs-overlay bs-gate"><blockquote>“Every customer gets a real answer within the hour.”<cite>Arthur, CEO, to the board</cite></blockquote><div className="bs-checks"><b>Jim needs evidence that the assistant…</b>{["uses current information", "fails safely", "keeps a person in control", "produces results the team can monitor"].map((x, i) => (<span key={x} style={{ ["--i" as string]: i }}>☐ {x}</span>))}</div></div></Pic>
        ), caption: ["Arthur told the board that every customer should receive a real answer within one hour. He wants visible progress before Brightside’s busy season. Jim, the COO, makes the final production decision.", "As the Value Architect, your job is to make the pressure visible without letting it replace evidence."], stop: { ask: "Name the pressure shaping the decision — and the evidence Jim will still need.", done: !!str(st["idea:pressure"]), body: <><Text k="idea:pressure" st={st} op={op} readOnly={readOnly} rows={2} label="The pressure shaping the decision" hint="The pressure" /><Text k="idea:evidence" st={st} op={op} readOnly={readOnly} rows={2} label="The evidence behind the idea" hint="The evidence" /></> } },
      ]} />
      <section className="bs-listen">
        <span className="ex-mono">As the Value Architect, you are listening for</span>
        <div className="bs-grid4">
          {([["idea:outcome", "The outcome people want"], ["idea:evidence", "The evidence behind the idea"], ["idea:pressure", "The pressure shaping the decision"], ["idea:limits", "The limits that still need to be agreed"]] as const).map(([k, l]) => (<label key={k}><b>{l}</b><Text k={k} st={st} op={op} readOnly={readOnly} rows={3} label={l} /></label>))}
        </div>
      </section>
    </>
  );
}

function Workshop({ st }: { st: St }) {
  const done = [true, true, !!(rows(st, "in").length || rows(st, "out").length || rows(st, "nd").length), !!Object.keys((st.room as object) ?? {}).length, !!(str(st["ev:pick"]) || str(st["ev:change"])), !!str(st.entry)];
  return (
    <>
      <Film label="From case to working session" color="#b78a12" shots={[
        { title: "Prepare the Room Before the Blueprint Workshop", secs: 11, view: <Pic src="workshop" />, caption: ["You now understand the current situation, the people involved, the proposed idea, and the pressure behind it. Your next step is to turn what you know into an Alignment Brief. The brief prepares the workshop. It does not decide the solution."] },
        { title: "Lesson 6 · The Value Blueprint Is Filled Together", secs: 12, view: (<div className="bs-crowd four">{([["ingrid", "brings the customer problem"], ["marco", "knows the systems and data"], ["rosa", "knows the rules"], ["sam", "knows how the work really happens"]] as const).map(([id, w], i) => (<span key={id} style={{ ["--i" as string]: i * 2 }}><Face id={id} size={110} /><small><b>{BS_PEOPLE.find((y) => y.id === id)!.name}</b> {w}</small></span>))}</div>), caption: ["In Lesson 6, you will facilitate a Blueprint workshop. The people who hold different parts of the answer will work through the Value Blueprint together.", "You are not expected to know every answer. Your job as the Value Architect is to ask clear questions, make disagreements visible, and capture the group’s decisions in one shared document."] },
        { title: "Lesson 5 · The Alignment Brief Prepares the Workshop", secs: 13, view: (<ol className="bs-sixfilm">{SIX.map((q, i) => (<li key={q} style={{ ["--i" as string]: i }}><i>{i + 1}</i>{q}</li>))}</ol>), caption: ["Before the workshop, you will create one page: the Alignment Brief. It answers six practical questions. This brief connects the case to the workshop."] },
      ]} />
      <div className="bs-hero"><img src={IMG("workshop")} alt="" /><div><span className="ex-mono">Prepare the working session</span><h3>Prepare the Room Before the Blueprint Workshop</h3><p>You now understand the current situation, the people involved, the proposed idea, and the pressure behind it. Your next step is to turn what you know into an Alignment Brief. The brief prepares the workshop. It does not decide the solution.</p></div></div>
      <section className="bs-filled">
        <span className="ex-mono">The Value Blueprint Is Filled Together</span>
        <p>In Lesson 6, you will facilitate a Blueprint workshop. The people who hold different parts of the answer will work through the Value Blueprint together.</p>
        <div className="bs-four">{([["ingrid", "brings the customer problem"], ["marco", "knows the systems and data"], ["rosa", "knows the rules"], ["sam", "knows how the work really happens"]] as const).map(([id, w], i) => { const x = BS_PEOPLE.find((y) => y.id === id)!; return (<div key={id} style={{ ["--pc" as string]: x.c, ["--i" as string]: i }}><Face id={id} size={64} /><b>{x.name}</b><span>{w}</span></div>); })}</div>
        <p>You are not expected to know every answer. Your job as the Value Architect is to ask clear questions, make disagreements visible, and capture the group’s decisions in one shared document.</p>
      </section>
      <section className="bs-six">
        <span className="ex-mono">The Alignment Brief Prepares the Workshop · it answers six practical questions</span>
        <ol>{SIX.map((q, i) => (<li key={q} className={done[i] ? "done" : ""} style={{ ["--i" as string]: i }}><i>{done[i] ? "✓" : i + 1}</i>{q}</li>))}</ol>
        <p className="bs-hint">The blank Alignment Brief is also a template: <a href="/templates?tpl=tpl-builtin-alignment-brief">Start a blank Alignment Brief ↗</a> for an initiative of your own.</p>
        <p className="po-note" style={{ margin: 0 }}>This brief connects the case to the workshop. Lesson 5 prepares the work. Lesson 6 fills the Value Blueprint together. The ticks follow your group’s work in the next cards.</p>
      </section>
    </>
  );
}

function Lanes({ k, label, st, op, readOnly, hint }: { k: string; label: string; st: St; op: Op; readOnly: boolean; hint: string }) {
  return (
    <div className={`bs-lane ${k}`}>
      <b>{label}</b>
      {rows(st, k).map((r) => (<span key={r.id}>{str(r.text)}{!readOnly ? <button aria-label="Remove" onClick={() => op({ key: k, op: "remove", id: r.id })}>×</button> : null}</span>))}
      {!readOnly ? <Add hint={hint} label={label} onAdd={(text) => op({ key: k, op: "push", value: { text } })} /> : null}
    </div>
  );
}

const SECTION_NAMES = BLUEPRINT.map(([n], i) => `Section ${i + 1} — ${n}`);

/** The Alignment Brief in its three sections: Scope & decision rights · The room · Discovery. */
function Brief({ st, op, readOnly, complete }: { st: St; op: Op; readOnly: boolean; complete?: boolean }) {
  const room = (st.room && typeof st.room === "object" ? st.room : {}) as Record<string, string>;
  const voices = rows(st, "voices"), extra = rows(st, "signals");
  const people = [...BS_PEOPLE.map((p) => ({ id: p.id, name: `${p.name} · ${p.tag}` })), ...voices.map((v) => ({ id: v.id, name: `${str(v.text)} · hidden voice` }))].filter((p) => room[p.id]);
  const filled = [rows(st, "in").length + rows(st, "out").length + rows(st, "nd").length > 0, people.length > 0, !!(str(st["ev:quote"]) || str(st.entry))];
  const sig = (pre: string, n: string) => (
    <div className="bs-sigrow" key={pre}><small>{n}</small><p>{str(st[`${pre}quote`]) || "—"}</p><p><b>Lens:</b> {str(st[`${pre}lens`]) || "—"}</p><p><b>Converts to:</b> {str(st[`${pre}change`]) || "—"}</p></div>
  );
  return (
    <section className="bs-brief">
      <header>
        <div><span className="ex-mono">Value Architect · Working document</span><h3>Align on intent before anything is built.</h3></div>
        <nav className="bs-pips" aria-label="Brief sections">{["Scope", "The room", "Discovery"].map((n, i) => (<span key={n} className={filled[i] ? "on" : ""}><i />{n}</span>))}</nav>
      </header>
      <p className="bs-hint">The Alignment Brief is the written product of <b>Sense &amp; Discover</b>: one page that says what we’re trying to achieve, who carries it, what’s in and out, and who belongs in the room — before any solution work starts. Every head nodding is not agreement. <b>This page is.</b></p>
      <div className="bs-band"><b>01</b><div><small>The starting agreement</small><h4>Scope &amp; decision rights</h4></div></div>
      <div className="bs-case">{BRIEF_CASE.map(([k, v]) => (<div key={k}><small>{k} <em>from the case</em></small><p>{v}</p></div>))}</div>
      <span className="ex-mono">Boundaries · IN / OUT / NOT DECIDED HERE · you write these</span>
      <p className="bs-hint">IN — what this initiative may change. OUT — what stays untouched. NOT DECIDED HERE — what belongs to a later decision, or to someone else. <b>If the Champion or Decision Maker would disagree with a line, it’s not a boundary yet — it’s an assumption.</b></p>
      <div className="bs-lanes">
        <Lanes k="in" label="IN" hint="+ in scope for version 1, Enter" st={st} op={op} readOnly={readOnly} />
        <Lanes k="out" label="OUT" hint="+ out of scope, Enter" st={st} op={op} readOnly={readOnly} />
        <Lanes k="nd" label="NOT DECIDED HERE" hint="+ decided elsewhere, Enter" st={st} op={op} readOnly={readOnly} />
      </div>
      {complete ? (
        <>
          <div className="bs-band"><b>02</b><div><small>The workshop invite list</small><h4>Map people to decisions — LIVE or ASYNC</h4></div></div>
          {people.length ? (
            <div className="bs-tbl"><table><thead><tr><th>Stakeholder</th><th>Relationship</th><th>Decisions owned or informed</th><th>LIVE / ASYNC</th></tr></thead><tbody>
              {people.map((p) => (<tr key={p.id}><th scope="row">{p.name}</th><td>{str(st[`rel:${p.id}`]) || "—"}</td><td>{str(st[`dec:${p.id}`]) || "—"}</td><td><b className={room[p.id]}>{room[p.id] === "live" ? "LIVE — in the room" : "ASYNC — consulted"}</b></td></tr>))}
            </tbody></table></div>
          ) : <p className="po-note" style={{ margin: 0 }}>Nobody placed yet: mark people LIVE or ASYNC in “Design the Room”.</p>}
          <div className="bs-band"><b>03</b><div><small>Sense &amp; Discover</small><h4>From signals to an entry point</h4></div></div>
          <div className="bs-sigs">{sig("ev:", "Strongest signal")}{extra.map((r, n) => sig(`sig:${r.id}:`, `Additional signal ${n + 1}`))}</div>
          <div className="bs-sum">
            <div className="wide"><small>Three discovery questions</small><p>{[1, 2, 3].map((n) => str(st[`dq:${n}`])).map((q, i) => `${i + 1}. ${q || "—"}`).join("   ")}</p></div>
            <div className="wide"><small>Discovery insights — human read + AI pressure-test</small><Text k="entry:insights" st={st} op={op} readOnly={readOnly} rows={3} label="Discovery insights" hint="Human first, then AI. What did the AI catch that you missed? What did you catch that it didn't?" /></div>
          </div>
          <div className="bs-product"><span>The product</span><b>Choose the entry point</b><p>{str(st.entry) ? `${SECTION_NAMES[BLUEPRINT.findIndex(([n]) => n === str(st.entry))] ?? str(st.entry)}` : "— choose it above"}</p><p className="why">{str(st["entry:why"]) || ""}</p></div>
        </>
      ) : null}
    </section>
  );
}

function Room({ st, op, readOnly }: { st: St; op: Op; readOnly: boolean }) {
  const room = (st.room && typeof st.room === "object" ? st.room : {}) as Record<string, string>;
  const voices = rows(st, "voices");
  const [open, setOpen] = useState<string | null>(null);
  const set = (id: string, mode: string) => op({ key: "room", op: "set", value: { ...room, [id]: room[id] === mode ? "" : mode } });
  const all = [...BS_PEOPLE.map((p) => ({ id: p.id, name: p.name, tag: p.tag, c: p.c, face: true })), ...voices.map((v) => ({ id: v.id, name: str(v.text), tag: "Hidden voice", c: "#7B8785", face: false }))];
  const lane = (mode: string) => all.filter((p) => (room[p.id] ?? "") === mode);
  const Chip = ({ p }: { p: (typeof all)[number] }) => {
    const rel = str(st[`rel:${p.id}`]);
    return (
      <div className={`bs-chip${open === p.id ? " open" : ""}`} style={{ ["--pc" as string]: p.c }}>
        <button className="bs-chiphead" onClick={() => setOpen(open === p.id ? null : p.id)} aria-expanded={open === p.id}>
          {p.face ? <Face id={p.id} size={40} /> : <span className="bs-ghost">?</span>}
          <span><b>{p.name}</b><small>{rel ? `${rel} · ` : ""}{p.tag}</small></span>
        </button>
        {!readOnly ? <span className="bs-move"><button aria-pressed={room[p.id] === "live"} onClick={() => set(p.id, "live")}>LIVE</button><button aria-pressed={room[p.id] === "async"} onClick={() => set(p.id, "async")}>ASYNC</button></span> : null}
        {open === p.id ? (
          <div className="bs-chipmore">
            <div className="bs-rel" role="radiogroup" aria-label={`${p.name}'s relationship`}>{RELATIONS.map((r) => (<button key={r} role="radio" aria-checked={rel === r} disabled={readOnly} onClick={() => op({ key: `rel:${p.id}`, op: "set", value: rel === r ? null : r })}>{r}</button>))}</div>
            <Text k={`dec:${p.id}`} st={st} op={op} readOnly={readOnly} rows={2} label={`Decisions ${p.name} owns or informs`} hint="The specific approval, evidence, constraint, or judgment involved." />
          </div>
        ) : null}
      </div>
    );
  };
  return (
    <>
      <div className="bs-lede"><span className="ex-mono">The workshop invite list</span><b>Map people to decisions — LIVE or ASYNC</b><p>LIVE means their judgment, negotiation, or commitment is needed in the conversation. ASYNC means their evidence or review can be gathered before or after. The goal is not maximum attendance — it’s the right voices at the right decision moments.</p><p className="bs-hint">Click a person to set their relationship and the decisions they own or inform.</p></div>
      <div className="bs-roomgrid">
        <div className="bs-col todo"><b>Not placed yet · {lane("").length}</b>{lane("").map((p) => (<Chip key={p.id} p={p} />))}
          {!readOnly ? <div className="bs-hidden"><small>Other or hidden voices — the roster nobody handed you. <b>Start with: who owns the data or documents that nobody claims?</b></small><Add hint="+ a hidden voice (role), Enter" label="Hidden voice" onAdd={(text) => op({ key: "voices", op: "push", value: { text } })} /></div> : null}
        </div>
        <div className="bs-col live"><b>LIVE · in the room · {lane("live").length}</b>{lane("live").map((p) => (<Chip key={p.id} p={p} />))}</div>
        <div className="bs-col async"><b>ASYNC · consulted · {lane("async").length}</b>{lane("async").map((p) => (<Chip key={p.id} p={p} />))}</div>
      </div>
      <section className="bs-debrief">
        <span className="ex-mono">Debrief · 5 min</span>
        {["Who's on your map that wasn't in the scenario's obvious cast?", "Which stakeholder did you mark ASYNC that another table marked LIVE? Defend it.", "Across tables: compare maps — who found voices the case didn't name, and why?"].map((q, i) => (<label key={q}><b>{q}</b><Text k={`d:room:${i}`} st={st} op={op} readOnly={readOnly} rows={2} label={q} /></label>))}
      </section>
    </>
  );
}

function SignalFields({ prefix, st, op, readOnly, quoteHint }: { prefix: string; st: St; op: Op; readOnly: boolean; quoteHint?: string }) {
  const lens = str(st[`${prefix}lens`]);
  return (
    <div className="bs-signal">
      <label className="bs-step"><span><i>1</i>Quote it</span><small>Their words, not yours. “I’m done being the punching bag” is a signal, not a process complaint.</small><Text k={`${prefix}quote`} st={st} op={op} readOnly={readOnly} rows={2} label="The strongest signal, quoted" hint={quoteHint} /></label>
      <div className="bs-step"><span><i>2</i>Choose a lens</span><small>Four discovery lenses. Follow the energy, not the map.</small>
        <div className="bs-lenses" role="radiogroup" aria-label="Lens">{LENSES.map(([n, d]) => (<button key={n} role="radio" aria-checked={lens === n} disabled={readOnly} onClick={() => op({ key: `${prefix}lens`, op: "set", value: lens === n ? null : n })}><b>{n}</b><small>{d}</small></button>))}</div>
      </div>
      <label className="bs-step"><span><i>3</i>Name what changes</span><small>Who does it pull into the room — and what does it change here? A seat (LIVE or ASYNC), a boundary, a sharper outcome, or your entry point.</small><Text k={`${prefix}change`} st={st} op={op} readOnly={readOnly} rows={2} label="What changes" /></label>
    </div>
  );
}

function Evidence({ st, op, readOnly }: { st: St; op: Op; readOnly: boolean }) {
  const pick = str(st["ev:pick"]);
  const extra = rows(st, "signals");
  const [ex, setEx] = useState(false);
  const choose = (i: number) => {
    const on = pick === String(i);
    op({ key: "ev:pick", op: "set", value: on ? null : String(i) });
    // Choosing a card offers its words as the quote, if the group has not written one yet.
    if (!on && !str(st["ev:quote"])) op({ key: "ev:quote", op: "set", value: EVIDENCE[i]!.quote });
  };
  return (
    <>
      <div className="bs-lede"><span className="ex-mono">Sense &amp; Discover</span><b>Read the Evidence Before You Ask AI</b><p>Each card below is something a Value Architect saw or heard at Brightside. It is evidence—not a conclusion and not a solution. Read the four cards with your group. Then choose one signal, select the lens that helps you understand it, and say what should change because of it. Your group makes the first judgment. The AI pressure-test comes next.</p></div>
      <div className="bs-chain" aria-label="What to do with a signal"><span><i>1</i>Quote it</span><b>→</b><span><i>2</i>Choose a lens</span><b>→</b><span><i>3</i>Name what changes</span><small>Quote what happened. Choose a lens. Decide what the evidence changes in the Alignment Brief.</small></div>
      <Film label="Sense & Discover · the evidence" color="#0b7f9b" shots={[
        ...EVIDENCE.map((e, i): Shot => ({ title: e.title, secs: 7, view: (<div className="bs-evshot"><small>{e.tag}</small><b>{e.title}</b><p>{e.body}</p>{i === 0 ? <div className="bs-msgs">{[1, 2, 3, 4].map((n) => (<span key={n} style={{ ["--i" as string]: n }}>Message {n}</span>))}</div> : i === 1 ? <div className="bs-bar20"><i /><span>20 questions → more than half the inbox</span></div> : i === 2 ? <Face id="sam" size={90} /> : <Face id="arthur" size={90} />}</div>) })),
        { title: "Your group makes the first judgment", secs: 3, view: (<div className="bs-crowd">{EVIDENCE.map((e, i) => (<span key={e.tag} style={{ ["--i" as string]: i }}><small><b>{e.tag}</b><br />{e.title}</small></span>))}</div>), stop: { ask: "Which card is your strongest signal?", done: pick !== "", body: <div className="bs-choice">{EVIDENCE.map((e, i) => (<button key={e.tag} role="radio" aria-checked={pick === String(i)} disabled={readOnly} onClick={() => choose(i)}>{e.title}</button>))}</div> } },
        { title: "Worked example · See how one quote changes the brief", secs: 13, view: (<div className="bs-chainfilm"><div style={{ ["--i" as string]: 0 }}><Face id="sam" size={70} /><small>The signal</small><p>“I know the answer is in the help pages somewhere. It’s faster to write it from memory.”</p></div><b>→</b><div style={{ ["--i" as string]: 1 }}><span className="bs-lensbadge">Assets</span><small>The lens</small><p>Brightside has about forty help pages, but agents do not know which ones to trust.</p></div><b>→</b><div style={{ ["--i" as string]: 2 }}><span className="bs-two"><Face id="marco" size={50} /><Face id="lena" size={50} /></span><small>What changes</small><p>Invite Marco and Lena LIVE. Add a boundary: version 1 may use only verified help pages, and someone must own those pages.</p></div></div>), caption: ["Sam’s quote tells us more than “the help pages are difficult.” It changes who needs to participate and what version 1 is allowed to use."] },
      ]} />
      <div className="bs-ev">
        {EVIDENCE.map((e, i) => (<button key={e.tag} className={`bs-card${pick === String(i) ? " on" : ""}`} style={{ ["--i" as string]: i }} disabled={readOnly} aria-pressed={pick === String(i)} onClick={() => choose(i)}><small>{e.tag}</small><b>{e.title}</b><span>{e.body}</span><em>{pick === String(i) ? "★ our strongest signal" : "Choose this signal"}</em></button>))}
      </div>
      <section className="bs-worked">
        <button className="bs-workedhead" aria-expanded={ex} onClick={() => setEx(!ex)}><span><span className="ex-mono">Worked example</span><b>See how one quote changes the brief</b></span><i aria-hidden>{ex ? "–" : "+"}</i></button>
        {ex ? (
          <div className="bs-workedbody">
            <p>Sam’s quote tells us more than “the help pages are difficult.” It changes who needs to participate and what version 1 is allowed to use.</p>
            <div className="bs-wrow"><Face id="sam" size={48} /><div><small>The signal</small><p>Sam — “I know the answer is in the help pages somewhere. It’s faster to write it from memory.”</p></div></div>
            <div className="bs-wrow"><b className="bs-lensbadge">Assets</b><div><small>The lens</small><p>Assets — Brightside has about forty help pages, but agents do not know which ones to trust.</p></div></div>
            <div className="bs-wrow"><span className="bs-two"><Face id="marco" size={36} /><Face id="lena" size={36} /></span><div><small>What changes</small><p>Invite Marco and Lena LIVE. Add a boundary: version 1 may use only verified help pages, and someone must own those pages.</p></div></div>
          </div>
        ) : null}
      </section>
      <section className="bs-signals1"><span className="ex-mono">Our strongest signal</span><SignalFields prefix="ev:" st={st} op={op} readOnly={readOnly} /></section>
      {extra.map((r, n) => (
        <section key={r.id} className="bs-signals1 extra"><header><span className="ex-mono">Additional signal {n + 1}</span>{!readOnly ? <button className="cc-solo" onClick={() => op({ key: "signals", op: "remove", id: r.id })}>Remove</button> : null}</header><SignalFields prefix={`sig:${r.id}:`} st={st} op={op} readOnly={readOnly} /></section>
      ))}
      {!readOnly ? <button className="po-btn plain bs-addsig" onClick={() => op({ key: "signals", op: "push", value: {} })}>+ Add another signal</button> : null}
      <section className="bs-dq">
        <span className="ex-mono">Three discovery questions</span>
        <p className="bs-hint">Open questions that test uncertainty — examples, frequency, consequence, ownership, exceptions. <b>At least one should be able to prove your reading wrong.</b></p>
        {[1, 2, 3].map((n) => (<label key={n}><i>{n}</i><Text k={`dq:${n}`} st={st} op={op} readOnly={readOnly} rows={2} label={`Discovery question ${n}`} hint={n === 1 ? "e.g., Walk me through the last email that took three days. Where did the time actually go?" : n === 2 ? "e.g., Of the twenty common questions, which ones have a help page you would trust today—and who would know?" : ""} /></label>))}
      </section>
      <details className="bs-signals">
        <summary><span className="ex-mono">Quick reference</span><b>Eight Common Acceleration Signals</b></summary>
        <p className="bs-hint">Use this list to name the kind of signal you are hearing. You do not need to memorize it. Look for the description that best matches the evidence your group chose.</p>
        <div>{SIGNALS.map(([n, d], i) => (<div key={n} className="bs-ref"><b>{i + 1}. {n}</b><small>{d}</small></div>))}</div>
      </details>
    </>
  );
}

function Partner({ config, st, op, readOnly }: { config: Record<string, unknown>; st: St; op: Op; readOnly: boolean }) {
  const route = str(st["pt:route"]), coach = str(config.coach), pack = str(config.pack);
  const pick = str(st["ev:pick"]);
  const signal = str(st["ev:quote"]) || (pick !== "" ? EVIDENCE[Number(pick)]?.title ?? "" : "");
  const fill = (v: string, tag: string) => v || `[${tag}]`;
  const prompt = `You are our Discovery Partner for the Brightside case. Use the Brightside Case Pack as the only source of case facts. Challenge our group’s reading of the evidence. Briefly identify: (1) one signal we may have missed, (2) one assumption we should test, (3) one discovery question we should improve, and (4) something only a person in the room could notice. Do not propose a solution. Do not choose our Blueprint entry point.

OUR GROUP’S READ
- Signal: ${fill(signal, "strongestSignal")}
- Lens: ${fill(str(st["ev:lens"]), "lens")}
- What we think should change: ${fill(str(st["ev:change"]), "conversion")}
- Our discovery questions:
1. ${str(st["dq:1"])}

2. ${str(st["dq:2"])}

3. ${str(st["dq:3"])}`;
  const missing = [!signal && "signal", !str(st["ev:lens"]) && "lens", !str(st["ev:change"]) && "what should change", ![1, 2, 3].every((n) => str(st[`dq:${n}`])) && "three discovery questions"].filter(Boolean) as string[];
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard.writeText(prompt).then(() => (setCopied(true), window.setTimeout(() => setCopied(false), 1800))).catch(() => undefined);
  const opt = (k: string, n: number, t: string, body: ReactNode) => (
    <div className={`bs-opt${route === k ? " on" : ""}`}>
      <button className="bs-optpick" disabled={readOnly} aria-pressed={route === k} onClick={() => op({ key: "pt:route", op: "set", value: route === k ? null : k })}><small>Option {n}</small><b>{t}</b><em>{route === k ? "✓ our route" : "Use this route"}</em></button>
      <div className="bs-optbody">{body}</div>
    </div>
  );
  return (
    <>
      <div className="bs-lede"><span className="ex-mono">Human first, then AI</span><b>Pressure-Test Your Group’s Read</b><p>Your group has already read the evidence and made a judgment. Now ask an AI—or another group—to challenge that judgment. The goal is simple: find evidence you missed, test an assumption, and improve your questions. The Discovery Partner does not choose a solution or an entry point. Your group still makes those decisions. Use only the fictional Brightside case and non-sensitive classroom notes.</p></div>
      <div className="bs-opts">
        {opt("coach", 1, "Use the Brightside Case Coach", <p>Open the {coach ? <a href={coach} target="_blank" rel="noreferrer noopener">Brightside Case Coach ↗</a> : "Brightside Case Coach"}. It already knows the case. Copy the prompt below, paste it into the coach, and send it.</p>)}
        {opt("pack", 2, "Use Another Approved AI", <p>{pack ? <a href={pack} target="_blank" rel="noreferrer noopener">Download the Brightside Case Pack ↗</a> : "Download the Brightside Case Pack"} and attach it to an AI your organization allows. Then copy the prompt below, paste it into the same conversation, and send it. If the tool cannot accept the file, use Option 3.</p>)}
        {opt("group", 3, "Use Another Group", <p>If no AI is available, exchange your read with another group. Ask them to identify one signal you missed, one assumption to test, and one question to improve.</p>)}
      </div>
      <section className="bs-prompt">
        <header>
          <div><span className="ex-mono">Your table’s read</span><b>Copy Your Pressure-Test Prompt</b><p>The prompt includes the signal, lens, change, and questions your group just saved. If a bracketed item is still empty, return to Evidence &amp; Signals and finish it before using the prompt.</p></div>
          <button className="cc-copy" onClick={copy}>{copied ? "Copied ✓" : "Copy prompt"}</button>
        </header>
        {missing.length ? <p className="bs-missing">Still empty in Evidence &amp; Signals: {missing.join(", ")}.</p> : <p className="bs-ready">✓ Your read is complete.</p>}
        <div className="cc-prompt"><header><b>Brightside Discovery Partner</b><small>Paste this into the Brightside Case Coach, or into another approved AI after attaching the Case Pack.</small></header><pre>{prompt}</pre></div>
        <p className="po-note" style={{ margin: 0 }}>Use only the fictional Brightside case and non-sensitive classroom notes.</p>
      </section>
      <div className="bs-vs">
        <label className="ai"><b>What the Discovery Partner noticed that we missed</b><Text k="pt:missed" st={st} op={op} readOnly={readOnly} rows={5} label="What it noticed that we missed" hint="One signal we missed · one assumption to test · one question to improve" /></label>
        <span aria-hidden>⇄</span>
        <label className="us"><b>What we caught that it didn’t</b><small>political subtext, what’s not there, the feel of the room</small><Text k="pt:caught" st={st} op={op} readOnly={readOnly} rows={5} label="What we caught that it didn't" /></label>
      </div>
    </>
  );
}

function Entry({ st, op, readOnly }: { st: St; op: Op; readOnly: boolean }) {
  const entry = str(st.entry);
  return (
    <>
      <div className="bs-lede"><span className="ex-mono">Choose the Entry Point</span><b>Where should the Blueprint conversation begin?</b><p>Complete the Alignment Brief: discovery insights, your entry point — and why you start there.</p></div>
      <div className="bs-entry">{BLUEPRINT.map(([n, q], i) => (<button key={n} disabled={readOnly} aria-pressed={entry === n} onClick={() => op({ key: "entry", op: "set", value: entry === n ? null : n })}><i>{i + 1}</i><b>Section {i + 1} — {n}</b><small>{q}</small></button>))}</div>
      <label className="bs-why"><b>Why start there?</b><Text k="entry:why" st={st} op={op} readOnly={readOnly} rows={3} label="Why start there" hint="Where is the unresolved uncertainty greatest? An entry point is where design starts — never what to skip." /></label>
      <Brief st={st} op={op} readOnly={readOnly} complete />
      <section className="bs-debrief">
        <span className="ex-mono">Debrief · 5 min</span>
        {["What did the AI notice that your table missed?", "What did you catch that it didn't? (political subtext, what's not there, the feel of the room)", "Who changed their entry point after discovery — why?", "Across tables: did tables choose different entry points on the same evidence? What does that tell you about where the energy lives?"].map((q, i) => (<label key={q}><b>{q}</b><Text k={`d:entry:${i}`} st={st} op={op} readOnly={readOnly} rows={2} label={q} /></label>))}
      </section>
    </>
  );
}

/** The slide's instructions: bold part headings and their bullets. */
function Intro({ text }: { text: string }) {
  const bold = (t: string) => t.split(/(\*\*[^*]+\*\*)/g).map((x, i) => (x.startsWith("**") ? <b key={i}>{x.slice(2, -2)}</b> : x));
  return (
    <div className="ex-intro bs-intro">
      {text.split(/\n{2,}/).map((para, i) => {
        const lines = para.split("\n").filter(Boolean);
        return lines.every((l) => /^\s*-\s/.test(l)) ? <ul key={i}>{lines.map((l, j) => (<li key={j}>{bold(l.replace(/^\s*-\s/, ""))}</li>))}</ul> : <p key={i}>{bold(para)}</p>;
      })}
    </div>
  );
}

export function BrightsideBoard({ config, st, op, readOnly }: { config: Record<string, unknown>; st: St; op: Op; readOnly: boolean }) {
  const part = str(config.part);
  const p = { st, op, readOnly };
  return (
    <div className="ex-board po bs">
      {str(config.intro) ? <Intro text={str(config.intro)} /> : null}
      {part === "meet" ? <Meet {...p} /> : part === "people" ? <Roster {...p} /> : part === "idea" ? <Idea {...p} /> : part === "workshop" ? <Workshop st={st} /> : part === "brief" ? <Brief {...p} /> : part === "room" ? <Room {...p} /> : part === "evidence" ? <Evidence {...p} /> : part === "partner" ? <Partner config={config} {...p} /> : part === "entry" ? <Entry {...p} /> : null}
    </div>
  );
}

/** The blank Alignment Brief (template "alignment-brief"): the same three sections, for your own initiative. */
export function AlignBriefBoard({ st, op, readOnly }: { st: St; op: Op; readOnly: boolean }) {
  const people = rows(st, "people"), extra = rows(st, "signals");
  const entry = str(st.entry);
  const set = (r: Row, value: Record<string, unknown>) => op({ key: "people", op: "update", id: r.id, value });
  return (
    <div className="ex-board po bs">
      <section className="bs-brief">
        <header><div><span className="ex-mono">Value Architect · Working document</span><h3>Align on intent before anything is built.</h3></div></header>
        <p className="bs-hint">The Alignment Brief is the written product of <b>Sense &amp; Discover</b>: one page that says what we’re trying to achieve, who carries it, what’s in and out, and who belongs in the room — before any solution work starts. Every head nodding is not agreement. <b>This page is.</b></p>
        <div className="bs-band"><b>01</b><div><small>The starting agreement</small><h4>Scope &amp; decision rights</h4></div></div>
        <p className="bs-hint">State the outcome without prescribing the answer. Name the three roles that carry the work. Make the boundaries visible — later discovery may refine them, but silent assumptions may not remain hidden.</p>
        <label className="bs-why"><b>Outcome, in plain words</b><small className="bs-hint">The observable customer or business outcome. <b>“Faster, trustworthy answers” is an outcome; “build a chatbot” is a proposed solution.</b></small><Text k="objective" st={st} op={op} readOnly={readOnly} rows={3} label="Outcome" hint="What must this initiative achieve — for whom, by how much?" /></label>
        <div className="bs-grid4">
          <label><b>Champion — name and role</b><small className="bs-hint">The active advocate for the outcome. Not automatically the decision owner.</small><Text k="champion" st={st} op={op} readOnly={readOnly} rows={2} label="Champion" hint="Name and role — add notes if useful." /></label>
          <label><b>Decision Maker — name and role</b><small className="bs-hint">The person who can approve, condition, pause, redirect, or stop it.</small><Text k="dm" st={st} op={op} readOnly={readOnly} rows={2} label="Decision Maker" hint="Name and role — add notes if useful." /></label>
          <label><b>Value Architect — name and role</b><small className="bs-hint">Facilitates alignment across business, people, data, technology, operations, risk, and viability. Improves the decision; never takes it away from its owner.</small><Text k="va" st={st} op={op} readOnly={readOnly} rows={2} label="Value Architect" hint="Name and role — add notes if useful." /></label>
        </div>
        <span className="ex-mono">Boundaries · IN / OUT / NOT DECIDED HERE</span>
        <p className="bs-hint">IN — what this initiative may change. OUT — what stays untouched. NOT DECIDED HERE — what belongs to a later decision, or to someone else. <b>If the Champion or Decision Maker would disagree with a line, it’s not a boundary yet — it’s an assumption.</b></p>
        <div className="bs-lanes"><Lanes k="in" label="IN" hint="+ IN, Enter" st={st} op={op} readOnly={readOnly} /><Lanes k="out" label="OUT" hint="+ OUT, Enter" st={st} op={op} readOnly={readOnly} /><Lanes k="nd" label="NOT DECIDED HERE" hint="+ NOT DECIDED HERE, Enter" st={st} op={op} readOnly={readOnly} /></div>
        <div className="bs-band"><b>02</b><div><small>The workshop invite list</small><h4>Map people to decisions — LIVE or ASYNC</h4></div></div>
        <p className="bs-hint">LIVE means their judgment, negotiation, or commitment is needed in the conversation. ASYNC means their evidence or review can be gathered before or after. The goal is not maximum attendance — it’s the right voices at the right decision moments.</p>
        <div className="bs-tbl"><table><thead><tr><th>Stakeholder</th><th>Relationship</th><th>Decisions owned or informed</th><th>LIVE / ASYNC</th><th /></tr></thead><tbody>
          {people.map((r) => (
            <tr key={r.id}>
              <td><CellBox r={r} k="who" set={set} readOnly={readOnly} hint="Name and role" /></td>
              <td><div className="bs-rel" style={{ ["--pc" as string]: "#6C4FB3" }}>{RELATIONS.map((x) => (<button key={x} role="radio" aria-checked={str(r.rel) === x} disabled={readOnly} onClick={() => set(r, { rel: str(r.rel) === x ? "" : x })}>{x}</button>))}</div></td>
              <td><CellBox r={r} k="dec" set={set} readOnly={readOnly} hint="The specific approval, evidence, constraint, or judgment involved." /></td>
              <td><div className="bs-move">{(["live", "async"] as const).map((m) => (<button key={m} aria-pressed={str(r.mode) === m} disabled={readOnly} onClick={() => set(r, { mode: str(r.mode) === m ? "" : m })}>{m.toUpperCase()}</button>))}</div></td>
              <td>{!readOnly ? <button className="ex-x" aria-label="Remove" onClick={() => op({ key: "people", op: "remove", id: r.id })}>×</button> : null}</td>
            </tr>
          ))}
        </tbody></table></div>
        {!readOnly ? <button className="po-btn plain bs-addsig" onClick={() => op({ key: "people", op: "push", value: {} })}>+ Add another stakeholder</button> : null}
        <label className="bs-why"><b>Other or hidden voices</b><small className="bs-hint">The roster nobody handed you. Name the role, what they know, and the decision they should influence. <b>Start with: who owns the data or documents that nobody claims?</b></small><Text k="hidden" st={st} op={op} readOnly={readOnly} rows={2} label="Other or hidden voices" /></label>
        <div className="bs-band"><b>03</b><div><small>Sense &amp; Discover</small><h4>From signals to an entry point</h4></div></div>
        <p className="bs-hint">Hear it — the signal, in their words. Read it — through one of four lenses. Point it — at who it pulls into the room. Land it — in this brief. A signal that changes nothing isn’t driving alignment yet.</p>
        <SignalFields prefix="ev:" st={st} op={op} readOnly={readOnly} />
        {extra.map((r, n) => (<section key={r.id} className="bs-signals1 extra"><header><span className="ex-mono">Additional signal {n + 1}</span>{!readOnly ? <button className="cc-solo" onClick={() => op({ key: "signals", op: "remove", id: r.id })}>Remove</button> : null}</header><SignalFields prefix={`sig:${r.id}:`} st={st} op={op} readOnly={readOnly} /></section>))}
        {!readOnly ? <button className="po-btn plain bs-addsig" onClick={() => op({ key: "signals", op: "push", value: {} })}>+ Add another signal</button> : null}
        <section className="bs-dq"><span className="ex-mono">Three discovery questions</span><p className="bs-hint">Open questions that test uncertainty — examples, frequency, consequence, ownership, exceptions. <b>At least one should be able to prove your reading wrong.</b></p>{[1, 2, 3].map((n) => (<label key={n}><i>{n}</i><Text k={`dq:${n}`} st={st} op={op} readOnly={readOnly} rows={2} label={`Discovery question ${n}`} /></label>))}</section>
        <label className="bs-why"><b>Discovery insights — human read + AI pressure-test</b><small className="bs-hint">Human first, then AI. What did the AI catch that you missed? What did you catch that it didn’t?</small><Text k="entry:insights" st={st} op={op} readOnly={readOnly} rows={3} label="Discovery insights" /></label>
        <div className="bs-product"><span>The product</span><b>Choose the entry point</b></div>
        <div className="bs-entry">{BLUEPRINT.map(([n, q], i) => (<button key={n} disabled={readOnly} aria-pressed={entry === n} onClick={() => op({ key: "entry", op: "set", value: entry === n ? null : n })}><i>{i + 1}</i><b>Section {i + 1} — {n}</b><small>{q}</small></button>))}</div>
        <label className="bs-why"><b>Why start there</b><Text k="entry:why" st={st} op={op} readOnly={readOnly} rows={3} label="Why start there" hint="Where is the unresolved uncertainty greatest? An entry point is where design starts — never what to skip." /></label>
        <p className="po-note" style={{ margin: 0 }}>THE CHAIN — hear it (the signal, in their words) · read it (Operations · Assets · Competitive · Mandates) · point it (a LIVE/ASYNC seat) · land it (in this brief). Signals over asks; the loudest voice is data, rarely the whole signal.</p>
      </section>
    </div>
  );
}
function CellBox({ r, k, set, readOnly, hint }: { r: Row; k: string; set: (r: Row, v: Record<string, unknown>) => void; readOnly: boolean; hint: string }) {
  const saved = str(r[k]);
  const [v, setV] = useState(saved);
  useEffect(() => setV(saved), [saved]);
  return <textarea className="vm-in" rows={2} value={v} placeholder={hint} aria-label={hint} disabled={readOnly} onChange={(e) => setV(e.target.value)} onBlur={() => v !== saved && set(r, { [k]: v.trim() })} />;
}
