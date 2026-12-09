// A course as its class companion lays it out: lessons, numbered sub-lessons and their activities,
// each with an introduction and items (questions, steps, content, prompts to copy, references).
// Every activity becomes a "wb" (workbook) exercise board that shows it as written.
import type { ActivitySpec } from "../activities.js";

export type CompanionItem = { t: "q" | "step" | "text" | "copy" | "link"; title?: string; text?: string; items?: CompanionItem[] };
export interface CompanionDoc {
  lessons: { n: number; title: string; subs: { n: string; title: string; activities: { title: string; kind: string; time?: string; intro?: string; items: CompanionItem[]; board?: string; config?: Record<string, unknown> }[] }[] }[];
}
/** An activity built in Flowise shows the agent beside its steps; activities with the same `shared` use one agent. */
export type FlowiseMark = { title: string; hint?: string; shared?: string; /** A ready-made public agent shown until someone pastes their own. */ url?: string };

/** Activities on one thread carry one piece of work from lesson to lesson (a scenario, then a
 * workflow, then its refinements): they keep their work in one place and show the thread so far.
 * `kind` marks the stop that picks the scenario and the stop that maps the workflow. */
export type ThreadMark = { id: string; label: string; kind?: "scenario" | "workflow" };
export type ThreadStop = { label: string; lesson: number; title: string; kind?: "scenario" | "workflow"; key?: string };

/** The key of the last question of an activity, as the workbook stores its answer. */
const lastQ = (items: CompanionItem[], path: string): string | undefined => {
  let k: string | undefined;
  items.forEach((it, i) => { if (it.t === "q") k = `a:${path}${i}`; else if (it.t === "step") k = lastQ(it.items ?? [], `${path}${i}.`) ?? k; });
  return k;
};

const minutes = (time?: string) => { const m = /(\d+)\s*min/.exec(time ?? ""); return m ? Number(m[1]) : undefined; };

export function companionCourse(doc: CompanionDoc, flowise: (sub: string, title: string) => FlowiseMark | undefined = () => undefined, thread: (sub: string, title: string) => ThreadMark | undefined = () => undefined): { title: string; activities: ActivitySpec[] }[] {
  // Every stop of every thread, in course order, so each stop can show the whole line.
  const stops = new Map<string, ThreadStop[]>();
  for (const l of doc.lessons) for (const s of l.subs) s.activities.forEach((a, i) => {
    const t = thread(s.n, a.title);
    if (!t || a.board) return;
    const key = t.kind ? undefined : lastQ(a.items, `${s.n}-${i}/`);
    stops.set(t.id, [...(stops.get(t.id) ?? []), { label: t.label, lesson: l.n, title: a.title, ...(t.kind ? { kind: t.kind } : {}), ...(key ? { key } : {}) }]);
  });
  return doc.lessons.map((l) => ({
    title: l.title,
    activities: l.subs.flatMap((s) =>
      s.activities.map((a, i): ActivitySpec => {
        const mark = flowise(s.n, a.title), prepare = minutes(a.time), th = a.board ? undefined : thread(s.n, a.title);
        return {
          title: `${s.n} · ${a.title}`,
          kind: a.kind,
          ...(prepare ? { prepare } : {}),
          steps: `${s.n} ${s.title}`,
          // A purpose-built board (a.board) keeps its own setup; every other activity is a workbook page.
          board: a.board ?? "wb",
          config: a.board ? { ...(a.config ?? {}) } : { ...(a.intro ? { intro: a.intro } : {}), items: a.items, ...(mark ? { flowise: { title: mark.title, ...(mark.hint ? { hint: mark.hint } : {}), ...(mark.url ? { url: mark.url } : {}) }, ...(mark.shared ? { shared: mark.shared, ns: `${s.n}-${i}` } : {}) } : {}), ...(th ? { shared: th.id, ns: `${s.n}-${i}`, thread: { id: th.id, label: th.label, ...(th.kind ? { kind: th.kind } : {}), stops: stops.get(th.id) ?? [] } } : {}) },
          width: 1200,
          height: 600,
        };
      }),
    ),
  }));
}
