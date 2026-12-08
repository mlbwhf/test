/**
 * Reading Jira sprint names the way PI planning tools write them, so a backlog pulled from Jira lands on
 * the right PI and iteration: "Q4.26.S1" is iteration 1 of PI "Q4.26", "Q4.26.IP" its Innovation and
 * Planning iteration, "PI 26.4 - Sprint 3" and "ART Rocket PI3 It 2" work the same way. A name that does
 * not follow the pattern gives null rather than a guess.
 */
export type SprintRef = { pi: string; iter: number | null; ip: boolean };

export function parseSprint(name: string): SprintRef | null {
  const s = name.trim().replace(/\s+/g, " ");
  if (!s) return null;
  const ip = /^(.*?)[\s._\-–—/]*\b(?:IP|I&P|Innovation(?: and| &)? Planning)(?: (?:Sprint|Iteration))?$/i.exec(s);
  if (ip && ip[1]!.trim()) return { pi: clean(ip[1]!), iter: null, ip: true };
  const it = /^(.*?)[\s._\-–—/]*\b(?:S|Sprint|I|It|Iter|Iteration)[ ._#-]?(\d{1,2})$/i.exec(s);
  if (it && it[1]!.trim() && /\d/.test(it[1]!)) return { pi: clean(it[1]!), iter: Number(it[2]), ip: false };
  return null;
}

const clean = (pi: string) => pi.trim().replace(/[\s._\-–—/]+$/, "");

/** The iteration a sprint name lands on in a PI of `n` iterations (the last is IP), or null when it is not in `pi`. */
export function sprintIteration(name: string, pi: string, n: number): number | null {
  const r = parseSprint(name);
  if (!r || r.pi.toLowerCase() !== pi.trim().toLowerCase()) return null;
  return r.ip ? n : r.iter && r.iter >= 1 && r.iter <= n ? r.iter : null;
}
