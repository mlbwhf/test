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

const minutes = (time?: string) => { const m = /(\d+)\s*min/.exec(time ?? ""); return m ? Number(m[1]) : undefined; };

export function companionCourse(doc: CompanionDoc, flowise: (sub: string, title: string) => FlowiseMark | undefined = () => undefined): { title: string; activities: ActivitySpec[] }[] {
  return doc.lessons.map((l) => ({
    title: l.title,
    activities: l.subs.flatMap((s) =>
      s.activities.map((a, i): ActivitySpec => {
        const mark = flowise(s.n, a.title), prepare = minutes(a.time);
        return {
          title: `${s.n} · ${a.title}`,
          kind: a.kind,
          ...(prepare ? { prepare } : {}),
          steps: `${s.n} ${s.title}`,
          // A purpose-built board (a.board) keeps its own setup; every other activity is a workbook page.
          board: a.board ?? "wb",
          config: a.board ? { ...(a.config ?? {}) } : { ...(a.intro ? { intro: a.intro } : {}), items: a.items, ...(mark ? { flowise: { title: mark.title, ...(mark.hint ? { hint: mark.hint } : {}), ...(mark.url ? { url: mark.url } : {}) }, ...(mark.shared ? { shared: mark.shared, ns: `${s.n}-${i}` } : {}) } : {}) },
          width: 1200,
          height: 600,
        };
      }),
    ),
  }));
}
