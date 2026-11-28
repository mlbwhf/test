// The public, read-only demo: one workspace (record.demo) with every class and the main templates
// filled in, opened with the well-known key "demo". Its visitor is a viewer, and the server refuses
// every change it asks for (auth.ts), so anyone can look around and nothing can be altered.

import { builtinTemplates, classTemplates, instantiate, templateRevision, TRANSFORMATION_CANVAS_EXAMPLE, VALUE_MAX_EXAMPLE, type Board } from "@trainyard/core";
import type { Principal } from "./auth.js";
import type { Tenants } from "./tenants.js";

export const DEMO_KEY = "demo";
const SYSTEM: Principal = { userId: "system", name: "Demo setup", role: "admin", anonymous: false, workspaceId: "", platformAdmin: true };
/** Raise when the seed changes: the demo's boards are rebuilt on the next start. */
const SEED = 4;

const HEXES = ["Is it time to adjust Lean budgets?", "Communication is hard", "Develop a transformation roadmap", "Do we have the metrics we need?", "Green Compass is not reliable", "Executive culture clash", "Portfolio structure pros and cons"];
const HEX_AT: [number, number][] = [[2, 1], [3, 1], [3, 2], [2, 2], [1, 2], [4, 1], [2, 3]];
const TONES = ["#06384a", "#0b7f9b", "#8accce", "#f7f1e3", "#f5b84c", "#a52412", "#1b6338"];

function seedBoards(now: string, teams: string[]): Board[] {
  const out: Board[] = [];
  for (const t of classTemplates(now)) {
    const b = instantiate(t, `demo-${t.id.replace(/^tpl-builtin-/, "")}`, t.name, now);
    b.fields = { ...b.fields, templateRev: templateRevision(t), demo: true };
    out.push(b);
  }
  const tpl = builtinTemplates(teams);
  const pick = (id: string, name: string, state?: Record<string, unknown>) => {
    const t = tpl.find((x) => x.id === `tpl-builtin-${id}`);
    if (!t) return;
    const b = instantiate(t, `demo-${id}`, name, now);
    if (state && b.frames[0]) b.frames[0].state = state;
    b.fields = { ...b.fields, demo: true };
    out.push(b);
  };
  pick("transformation-canvas", "Transformation canvas · CARS example", TRANSFORMATION_CANVAS_EXAMPLE as unknown as Record<string, unknown>);
  pick("hexagon-canvas", "Hexagon canvas · TTC transformation challenges", {
    hexes: HEXES.map((text, i) => ({ id: `h${i}`, text, tone: TONES[i], c: HEX_AT[i]![0], r: HEX_AT[i]![1] })),
    "why:h0|h1": "Leaders tell different stories about funding, so the budget debate never lands.",
    "why:h2|h3": "We cannot sequence the roadmap without metrics that show where we stand.",
  });
  pick("value-maximization", "Value Maximization Worksheet · Harbor Mobile", { ...VALUE_MAX_EXAMPLE });
  pick("program-board", "PI planning board");
  pick("retrospective", "Iteration retrospective");
  return out;
}

/** Creates the demo workspace on first start and keeps its boards to the current seed. */
export async function ensureDemo(tenants: Tenants): Promise<string> {
  const actor = { ...SYSTEM, workspaceId: tenants.platformId };
  let rec = tenants.records().find((r) => r.demo);
  if (!rec) {
    rec = await tenants.create({ name: "Trainyard demo", plan: "academy", seats: 20, ownerUserId: "demo", note: "Public read-only demo" }, actor);
    rec.demo = true;
    await tenants.platform.commit(actor, "workspace.demo", { workspaceId: rec.id });
  }
  const store = await tenants.get(rec.id);
  const ws = store.state.workspace;
  if (ws.boards?.some((b) => b.fields?.demo) && (store.state as { demoSeed?: number }).demoSeed === SEED) return rec.id;
  ws.boards = [...(ws.boards ?? []).filter((b) => !b.fields?.demo), ...seedBoards(new Date().toISOString(), ws.teams.map((t) => t.name))];
  (store.state as { demoSeed?: number }).demoSeed = SEED;
  await tenants.run(store, () => store.commit({ ...actor, workspaceId: rec!.id }, "demo.seed", { seed: SEED, boards: ws.boards!.length }));
  return rec.id;
}
