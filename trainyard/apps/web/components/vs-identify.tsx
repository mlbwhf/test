"use client";

// The value stream identification template (SAFe's operational value stream template and the five
// workshop steps), used on the value streams page and on the Implementing SAFe class boards.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  artFit,
  devStreamPeople,
  identificationIssues,
  stepImpact,
  type ArtTopology,
  type IdentificationIssue,
  type OvsType,
  VS_WORKSHOP_STEPS,
  type ValueStreamIdentification,
  applyTypeExample,
  isTypeExample,
} from "@trainyard/core";
import { Popover } from "@/components/plan-board";
import { VsBreakdown } from "@/components/vs-breakdown";

export type Vsi = ValueStreamIdentification & { issues?: IdentificationIssue[] };

/** How a group or train whose headcount is not known yet reads. */
const TBD = "[size TBD]";
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
const strip = <T extends object>(x: T, keys: string[]): T => Object.fromEntries(Object.entries(x).filter(([k]) => !keys.includes(k))) as T;

// ---- identification ------------------------------------------------------------------------

const STAGES = VS_WORKSHOP_STEPS;

type Anchor = DOMRect;
type Open = { kind: "step" | "system" | "group" | "dvs" | "art" | "trigger" | "value"; id: string; anchor: Anchor } | null;

const at = (e: React.MouseEvent) => (e.currentTarget as HTMLElement).getBoundingClientRect();

/** Text that turns into an input when clicked; saves on blur or Enter. */
function Click({ value, onChange, placeholder, className, style, multiline, label }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string; style?: React.CSSProperties; multiline?: boolean; label: string }) {
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  if (!editing)
    return (
      <span role="button" tabIndex={0} aria-label={`${label}: click to edit`} title="Click to edit" className={`vs-click ${className ?? ""}`} style={style} onClick={() => setEditing(true)} onKeyDown={(e) => e.key === "Enter" && setEditing(true)}>
        {value || <span className="faint">{placeholder ?? "…"}</span>}
      </span>
    );
  const done = () => {
    setEditing(false);
    if (v !== value) onChange(v);
  };
  const common = { autoFocus: true, value: v, "aria-label": label, onBlur: done, className: "input", style: { ...style, width: "100%" } } as const;
  return multiline ? (
    <textarea {...common} rows={2} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Escape" && (setV(value), setEditing(false))} />
  ) : (
    <input
      {...common}
      onChange={(e) => setV(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.currentTarget as HTMLInputElement).blur();
        if (e.key === "Escape") {
          setV(value);
          setEditing(false);
        }
      }}
    />
  );
}

export function IdentifyView({ vsi, types, topologies, dirty, onChange, onSave, onReset, onMeasure, stage0, embedded }: { vsi: Vsi; types: OvsType[]; topologies: { id: string; name: string; blurb: string }[]; dirty?: boolean; onChange: (v: Vsi) => void; onSave?: () => void; onReset?: () => void; onMeasure?: () => void; /** The workshop step it opens on (1 to 5; 6 is the full breakdown). */ stage0?: number; /** On a class board: every change is kept at once, so there is nothing to save or measure. */ embedded?: boolean }) {
  const [stage, setStage] = useState(stage0 ?? 5);
  useEffect(() => {
    if (stage0) setStage(stage0);
  }, [stage0]);
  const [sel, setSel] = useState<string | null>(vsi.steps[3]?.id ?? vsi.steps[0]?.id ?? null);
  const [open, setOpen] = useState<Open>(null);
  const cols = vsi.steps.length + 2;
  const colOf = new Map(vsi.steps.map((s, i) => [s.id, i + 2]));
  const spanOf = (stepIds: string[]) => {
    const xs = stepIds.map((id) => colOf.get(id)).filter((x): x is number => !!x);
    if (!xs.length) return "1 / -1";
    const a = Math.min(...xs);
    const b = Math.max(...xs);
    return `${a} / span ${b - a + 1}`;
  };
  const sysSteps = (ids: string[]) => vsi.systems.filter((s) => ids.includes(s.id)).flatMap((s) => s.stepIds);
  // Each solution is one box under the first step it serves that has room, wired to exactly the
  // steps it supports, as on SAFe's patterns. A solution serving no step (the product the
  // customer receives, a design platform) sits at the value end.
  const sysCol = useMemo(() => {
    const taken = new Set<number>();
    const out = new Map<string, number>();
    const first = (ids: string[]) => Math.min(...ids.map((id) => colOf.get(id) ?? cols));
    for (const s of [...vsi.systems].sort((a, b) => first(a.stepIds) - first(b.stepIds))) {
      const xs = s.stepIds.map((id) => colOf.get(id)).filter((x): x is number => !!x).sort((a, b) => a - b);
      if (!xs.length) {
        out.set(s.id, cols);
        continue;
      }
      // The nearest free column from its first step onwards, so boxes line up as on the pattern.
      let c: number | undefined;
      for (let k = xs[0]!; c === undefined && k < cols; k++) if (!taken.has(k)) c = k;
      c ??= xs[0]!;
      taken.add(c);
      out.set(s.id, c);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vsi.systems, vsi.steps]);
  /** The columns under a set of solutions' boxes; at least two wide so trains fit. */
  const boxSpan = (sysIds: string[]) => {
    const xs = sysIds.map((id) => sysCol.get(id)).filter((x): x is number => !!x);
    if (!xs.length) return "1 / -1";
    let a = Math.min(...xs);
    const b = Math.max(...xs);
    if (a === b && a > 1) a -= 1;
    return `${a} / span ${b - a + 1}`;
  };

  // Wires from each solution box up to the chevrons it supports, and down to its development value stream.
  const wrapRef = useRef<HTMLDivElement>(null);
  const chevRef = useRef(new Map<string, HTMLElement>());
  const sysRef = useRef(new Map<string, HTMLElement>());
  const dvsRef = useRef(new Map<string, HTMLElement>());
  const [wires, setWires] = useState<{ d: string; hot: boolean; dot?: [number, number] }[]>([]);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const base = wrap.getBoundingClientRect();
      const rel = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
      };
      const out: { d: string; hot: boolean; dot?: [number, number] }[] = [];
      if (stage >= 2) {
        const perStep = new Map<string, string[]>();
        for (const sy of vsi.systems) for (const id of sy.stepIds) perStep.set(id, [...(perStep.get(id) ?? []), sy.id]);
        for (const sy of vsi.systems) {
          const box = sysRef.current.get(sy.id);
          if (!box) continue;
          const b = rel(box);
          sy.stepIds.forEach((id, k) => {
            const chev = chevRef.current.get(id);
            if (!chev) return;
            const c = rel(chev);
            const share = perStep.get(id) ?? [sy.id];
            const x2 = c.x + c.w / 2 + (share.indexOf(sy.id) - (share.length - 1) / 2) * 16;
            const y2 = c.y + c.h;
            const x1 = b.x + b.w / 2 + (k - (sy.stepIds.length - 1) / 2) * 8;
            const y1 = b.y;
            const m = (y1 + y2) / 2;
            out.push({ d: `M${x1},${y1} C${x1},${m} ${x2},${m} ${x2},${y2}`, hot: sel === id, dot: [x2, y2 + 3] });
          });
        }
      }
      if (stage >= 4) {
        for (const d of vsi.devStreams) {
          const strip = dvsRef.current.get(d.id);
          if (!strip) continue;
          const t = rel(strip);
          for (const id of d.systemIds) {
            const box = sysRef.current.get(id);
            if (!box) continue;
            const b = rel(box);
            const x1 = b.x + b.w / 2;
            const y1 = b.y + b.h;
            const x2 = Math.min(Math.max(x1, t.x + 12), t.x + t.w - 12);
            out.push({ d: `M${x1},${y1} L${x1},${t.y - 10} L${x2},${t.y - 10} L${x2},${t.y}`, hot: false });
          }
        }
      }
      setWires(out);
    };
    measure();
    // Boxes rise in with an animation; measure again once they have landed.
    const later = window.setTimeout(measure, 700);
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => (window.clearTimeout(later), ro.disconnect());
  }, [vsi, stage, sel]);
  const impact = sel ? stepImpact(vsi, sel) : null;
  const hitSys = new Set(impact?.systems.map((s) => s.id) ?? []);
  const dim = (ids: string[]) => (impact && hitSys.size && !ids.some((x) => hitSys.has(x)) ? "dim" : "");
  const issues = identificationIssues(vsi);
  const type = types.find((t) => t.id === vsi.type);
  const set = (patch: Partial<Vsi>) => onChange({ ...vsi, ...patch });
  // Picking a type loads that type's example (steps, solutions, development value streams), as in
  // SAFe's patterns. Work already done on this identification is only replaced after a yes.
  const switchType = (id: string) => {
    if (!id) return onChange(strip(vsi, ["type"]));
    const next = types.find((t) => t.id === id);
    if (!next || !next.example.steps.length) return set({ type: id });
    if (!isTypeExample(vsi, type) && !window.confirm(`Load the ${next.name} example? It replaces this identification's steps, solutions, people, development value streams and trains. Cancel keeps them and only changes the type.`)) return set({ type: id });
    setSel(null);
    onChange(applyTypeExample(vsi, next, new Date().toISOString()) as Vsi);
  };
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const setStep = (id: string, patch: Partial<Vsi["steps"][number]>) => set({ steps: vsi.steps.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const setSystem = (id: string, patch: Partial<Vsi["systems"][number]>) => set({ systems: vsi.systems.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const setGroup = (id: string, patch: Partial<Vsi["groups"][number]>) => set({ groups: vsi.groups.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const setDvs = (id: string, patch: Partial<Vsi["devStreams"][number]>) => set({ devStreams: vsi.devStreams.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const setArt = (id: string, patch: Partial<Vsi["arts"][number]>) => set({ arts: vsi.arts.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const moveStep = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= vsi.steps.length) return;
    const out = [...vsi.steps];
    [out[i], out[j]] = [out[j]!, out[i]!];
    set({ steps: out });
  };
  const addStepAfter = (i: number) => {
    const st = { id: uid("step"), name: "New step", actor: "staff" as const };
    const out = [...vsi.steps];
    out.splice(i + 1, 0, st);
    set({ steps: out });
    setSel(st.id);
    return st.id;
  };
  const chips = (label: string, options: { id: string; name: string }[], selected: string[], onToggle: (id: string) => void) => (
    <div>
      <span className="faint" style={{ fontSize: "0.72rem" }}>
        {label}
      </span>
      <div className="row" style={{ gap: 4, marginTop: 4, flexWrap: "wrap" }}>
        {options.map((o) => (
          <label key={o.id} className="chip" style={{ textTransform: "none", letterSpacing: 0, cursor: "pointer", background: selected.includes(o.id) ? "var(--ink)" : undefined, color: selected.includes(o.id) ? "#fff" : undefined }}>
            <input type="checkbox" style={{ display: "none" }} checked={selected.includes(o.id)} onChange={() => onToggle(o.id)} /> {o.name}
          </label>
        ))}
        {!options.length ? <span className="faint">none yet</span> : null}
      </div>
    </div>
  );
  const sysOptions = vsi.systems.map((x) => ({ id: x.id, name: x.name.replace(/ system$/i, "") }));
  const stepOptions = vsi.steps.map((x) => ({ id: x.id, name: x.name }));
  const dvsPeople = (id: string) => devStreamPeople(vsi, id).people;
  // A stream with a group whose size is not known yet reads "[size TBD]" rather than a partial count.
  const dvsSize = (id: string) => (devStreamPeople(vsi, id).groups.some((g) => g.sizeTbd) ? TBD : `${dvsPeople(id)} people`);
  const close = () => setOpen(null);
  const remove = (label: string) => (
    <button className="btn small ghost" style={{ color: "var(--crit)" }} aria-label={`Remove ${label}`}>
      Remove
    </button>
  );

  // The editor for whatever was clicked.
  let editor: React.ReactNode = null;
  if (open?.kind === "step") {
    const i = vsi.steps.findIndex((x) => x.id === open.id);
    const s = vsi.steps[i];
    editor = s ? (
      <Popover anchor={open.anchor} title={`Step ${i + 1}`} onClose={close}>
        <label>
          Step
          <input className="input" autoFocus value={s.name} onChange={(e) => setStep(s.id, { name: e.target.value })} />
        </label>
        <div className="plan-pop-row">
          <label>
            Who does it
            <select className="select" value={s.actor} onChange={(e) => setStep(s.id, { actor: e.target.value as "customer" | "staff" })}>
              <option value="customer">The customer</option>
              <option value="staff">Our people</option>
            </select>
          </label>
          <label>
            People involved (shown above)
            <input className="input" placeholder="e.g. Marketing, Sales" value={s.people ?? ""} onChange={(e) => (e.target.value ? setStep(s.id, { people: e.target.value }) : set({ steps: vsi.steps.map((x) => (x.id === s.id ? strip(x, ["people"]) : x)) }))} />
          </label>
        </div>
        <div className="plan-pop-actions">
          <span className="row" style={{ gap: 4 }}>
            <button className="btn small ghost" onClick={() => moveStep(i, -1)} disabled={i === 0}>
              ← Earlier
            </button>
            <button className="btn small ghost" onClick={() => moveStep(i, 1)} disabled={i === vsi.steps.length - 1}>
              Later →
            </button>
            <button className="btn small" onClick={() => setOpen({ kind: "step", id: addStepAfter(i), anchor: open.anchor })}>
              + Step after
            </button>
          </span>
          <span onClick={() => (set({ steps: vsi.steps.filter((x) => x.id !== s.id), systems: vsi.systems.map((y) => ({ ...y, stepIds: y.stepIds.filter((z) => z !== s.id) })) }), close())}>{remove(s.name)}</span>
        </div>
      </Popover>
    ) : null;
  } else if (open?.kind === "system") {
    const s = vsi.systems.find((x) => x.id === open.id);
    editor = s ? (
      <Popover anchor={open.anchor} title="Solution" onClose={close}>
        <label>
          Name
          <input className="input" autoFocus value={s.name} onChange={(e) => setSystem(s.id, { name: e.target.value })} />
        </label>
        <label>
          What it does
          <input className="input" value={s.note ?? ""} onChange={(e) => setSystem(s.id, { note: e.target.value })} />
        </label>
        {chips("Supports the steps", stepOptions, s.stepIds, (id) => setSystem(s.id, { stepIds: toggle(s.stepIds, id) }))}
        <div className="plan-pop-actions">
          <span />
          <span onClick={() => (set({ systems: vsi.systems.filter((x) => x.id !== s.id), groups: vsi.groups.map((gr) => ({ ...gr, systemIds: gr.systemIds.filter((z) => z !== s.id) })), devStreams: vsi.devStreams.map((d) => ({ ...d, systemIds: d.systemIds.filter((z) => z !== s.id) })), arts: vsi.arts.map((a) => ({ ...a, systemIds: a.systemIds.filter((z) => z !== s.id) })) }), close())}>{remove(s.name)}</span>
        </div>
      </Popover>
    ) : null;
  } else if (open?.kind === "group") {
    const g = vsi.groups.find((x) => x.id === open.id);
    editor = g ? (
      <Popover anchor={open.anchor} title="People who develop and support" onClose={close}>
        <div className="plan-pop-row">
          <label>
            How many
            <input className="input" type="number" min={0} autoFocus disabled={!!g.sizeTbd} value={g.people} onChange={(e) => setGroup(g.id, { people: Math.max(0, Math.round(Number(e.target.value) || 0)) })} />
            <span className="row" style={{ gap: 6, fontSize: "0.8rem" }}>
              <input type="checkbox" checked={!!g.sizeTbd} onChange={(e) => setGroup(g.id, { sizeTbd: e.target.checked })} /> Size not known yet
            </span>
          </label>
          <label>
            Function
            <input className="input" list="vs-functions" placeholder="Development, Support, Legal…" value={g.function ?? ""} onChange={(e) => (e.target.value ? setGroup(g.id, { function: e.target.value }) : set({ groups: vsi.groups.map((x) => (x.id === g.id ? strip(x, ["function"]) : x)) }))} />
            <datalist id="vs-functions">
              {["Development", "Support", "Operations", "Legal", "Marketing", "Sales", "Compliance", "Architecture", "Data"].map((f) => (
                <option key={f} value={f} />
              ))}
            </datalist>
          </label>
        </div>
        <label>
          Location(s)
          <input className="input" placeholder="e.g. Bangalore · Delhi" value={g.locations} onChange={(e) => setGroup(g.id, { locations: e.target.value })} />
        </label>
        {chips("Build or run", sysOptions, g.systemIds, (id) => setGroup(g.id, { systemIds: toggle(g.systemIds, id) }))}
        <label>
          Part of the development value stream
          <select className="select" value={g.devStreamId ?? ""} onChange={(e) => (e.target.value ? setGroup(g.id, { devStreamId: e.target.value }) : set({ groups: vsi.groups.map((x) => (x.id === g.id ? strip(x, ["devStreamId"]) : x)) }))}>
            <option value="">Through the solutions they build</option>
            {vsi.devStreams.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <div className="plan-pop-actions">
          <span />
          <span onClick={() => (set({ groups: vsi.groups.filter((x) => x.id !== g.id) }), close())}>{remove("these people")}</span>
        </div>
      </Popover>
    ) : null;
  } else if (open?.kind === "dvs") {
    const d = vsi.devStreams.find((x) => x.id === open.id);
    editor = d ? (
      <Popover anchor={open.anchor} title="Development value stream" onClose={close}>
        <label>
          Name
          <input className="input" autoFocus value={d.name} onChange={(e) => setDvs(d.id, { name: e.target.value })} />
        </label>
        <label>
          What it develops
          <input className="input" value={d.note ?? ""} onChange={(e) => setDvs(d.id, { note: e.target.value })} />
        </label>
        {chips("Solutions it builds", sysOptions, d.systemIds, (id) => setDvs(d.id, { systemIds: toggle(d.systemIds, id) }))}
        <span className="faint" style={{ fontSize: "0.8rem" }}>
          {dvsSize(d.id)}: {devStreamPeople(vsi, d.id).groups.map((g) => `${g.sizeTbd ? TBD : g.people} ${g.function ?? ""} ${g.locations}`.replace(/\s+/g, " ").trim()).join(" · ") || "no one yet"}
        </span>
        <div className="plan-pop-actions">
          <button className="btn small" onClick={() => set({ groups: [...vsi.groups, { id: uid("grp"), people: 5, locations: "Location", function: "Support", systemIds: [], devStreamId: d.id }] })}>
            + People the business solution needs
          </button>
          <span onClick={() => (set({ devStreams: vsi.devStreams.filter((x) => x.id !== d.id), arts: vsi.arts.map((a) => (a.devStreamId === d.id ? strip(a, ["devStreamId"]) : a)), groups: vsi.groups.map((g) => (g.devStreamId === d.id ? strip(g, ["devStreamId"]) : g)) }), close())}>{remove(d.name)}</span>
        </div>
      </Popover>
    ) : null;
  } else if (open?.kind === "art") {
    const a = vsi.arts.find((x) => x.id === open.id);
    editor = a ? (
      <Popover anchor={open.anchor} title="Agile Release Train" onClose={close} width={380}>
        <div className="plan-pop-row">
          <label>
            Name
            <input className="input" autoFocus value={a.name} onChange={(e) => setArt(a.id, { name: e.target.value })} />
          </label>
          <label>
            People
            <input className="input" type="number" min={0} disabled={!!a.sizeTbd} value={a.people} onChange={(e) => setArt(a.id, { people: Math.max(0, Math.round(Number(e.target.value) || 0)) })} />
            <span className="row" style={{ gap: 6, fontSize: "0.8rem" }}>
              <input type="checkbox" checked={!!a.sizeTbd} onChange={(e) => setArt(a.id, { sizeTbd: e.target.checked })} /> Size not known yet
            </span>
          </label>
        </div>
        <label>
          Scope and who builds it
          <input className="input" placeholder="e.g. EI rules and logic · built by a supplier" value={a.note ?? ""} onChange={(e) => setArt(a.id, { note: e.target.value })} />
        </label>
        <label>
          Locations
          <input className="input" placeholder="e.g. 40 US · 60 Bangalore" value={a.locations} onChange={(e) => setArt(a.id, { locations: e.target.value })} />
        </label>
        <div className="plan-pop-row">
          <label>
            Topology
            <select className="select" value={a.topology ?? ""} onChange={(e) => (e.target.value ? setArt(a.id, { topology: e.target.value as ArtTopology }) : set({ arts: vsi.arts.map((x) => (x.id === a.id ? strip(x, ["topology"]) : x)) }))}>
              <option value="">Not decided</option>
              {topologies.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Development value stream
            <select className="select" value={a.devStreamId ?? ""} onChange={(e) => (e.target.value ? setArt(a.id, { devStreamId: e.target.value }) : set({ arts: vsi.arts.map((x) => (x.id === a.id ? strip(x, ["devStreamId"]) : x)) }))}>
              <option value="">None</option>
              {vsi.devStreams.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {a.topology ? <span className="faint" style={{ fontSize: "0.78rem" }}>{topologies.find((t) => t.id === a.topology)?.blurb}</span> : null}
        {chips("Owns the solutions", sysOptions, a.systemIds, (id) => setArt(a.id, { systemIds: toggle(a.systemIds, id) }))}
        <div className="plan-pop-actions">
          <span />
          <span onClick={() => (set({ arts: vsi.arts.filter((x) => x.id !== a.id) }), close())}>{remove(a.name)}</span>
        </div>
      </Popover>
    ) : null;
  }

  return (
    <>
      <section className="panel panel-body stack">
        <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <div className="stack" style={{ gap: 4, maxWidth: 760 }}>
            <span className="eyebrow">Value stream identification</span>
            <p className="muted" style={{ margin: 0 }}>{stage === 6 ? "All five levels at once: operational steps, the solutions behind them, the people who build them, the development value streams they form and the trains cut from them, with coverage per level and which trains each step depends on." : STAGES[stage - 1]![1]}</p>
          </div>
          {embedded ? (
            <span className="faint" style={{ fontSize: "0.85rem" }}>Click anything to change it · saved for your group as you go</span>
          ) : (
          <div className="row">
            <button className="btn" onClick={onMeasure}>
              Measure it
            </button>
            {dirty ? (
              <>
                <button className="btn ghost" onClick={onReset}>
                  Discard
                </button>
                <button className="btn primary" onClick={onSave}>
                  Save
                </button>
              </>
            ) : (
              <span className="faint" style={{ fontSize: "0.85rem" }}>Click anything to change it</span>
            )}
          </div>
          )}
        </div>
        <div className="row" role="group" aria-label="Workshop steps">
          {STAGES.map(([label], i) => (
            <button key={label} className={`btn small ${stage === i + 1 ? "primary" : ""}`} onClick={() => setStage(i + 1)} aria-pressed={stage === i + 1}>
              {i + 1} · {label}
            </button>
          ))}
          <button className={`btn small ${stage === 6 ? "primary" : ""}`} onClick={() => setStage(6)} aria-pressed={stage === 6}>
            Full breakdown · all five levels
          </button>
        </div>
      </section>

      {/* The operational value stream template, SAFe's seven fields. */}
      <section className="panel panel-body vs-template" aria-label="Operational value stream template">
        <div className="vs-tpl-row">
          <span className="vs-tpl-k">Type</span>
          <div className="row" style={{ gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <select className="select" aria-label="Operational value stream type" value={vsi.type ?? ""} onChange={(e) => switchType(e.target.value)} style={{ width: "auto" }}>
              <option value="">Not set</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} operational value stream{t.builtin ? "" : " (yours)"}
                </option>
              ))}
            </select>
            {type ? <span className="faint" style={{ fontSize: "0.8rem", flex: "1 1 300px" }}>{type.blurb} Choosing a type loads its example.</span> : null}
          </div>
        </div>
        <div className="vs-tpl-row">
          <span className="vs-tpl-k">Name</span>
          <Click label="Name" value={vsi.name} onChange={(v) => set({ name: v })} className="vs-tpl-name" />
        </div>
        <div className="vs-tpl-row">
          <span className="vs-tpl-k">Description</span>
          <Click label="Description" value={vsi.description ?? ""} placeholder="What the value stream provides, in one sentence" onChange={(v) => set({ description: v })} multiline />
        </div>
        <div className="vs-tpl-row">
          <span className="vs-tpl-k">Customer(s)</span>
          <Click label="Customers" value={vsi.customers ?? ""} placeholder="Who receives the value: internal, external or both" onChange={(v) => set({ customers: v })} />
        </div>
        <div className="vs-tpl-row">
          <span className="vs-tpl-k">Triggers</span>
          <Click label="Trigger" value={vsi.trigger} placeholder="What starts the flow of value" onChange={(v) => set({ trigger: v })} />
        </div>
        <div className="vs-tpl-row">
          <span className="vs-tpl-k">Value received to enterprise</span>
          <Click label="Value to the enterprise" value={vsi.valueToEnterprise ?? vsi.value} placeholder="e.g. Repayment plus interest" onChange={(v) => set({ valueToEnterprise: v, value: v })} />
        </div>
        <div className="vs-tpl-row">
          <span className="vs-tpl-k">Value received to customer</span>
          <Click label="Value to the customer" value={vsi.valueToCustomer ?? ""} placeholder="e.g. Loan" onChange={(v) => set({ valueToCustomer: v })} />
        </div>
        {type?.pattern ? (
          <div className="vs-tpl-row">
            <span className="vs-tpl-k">Development pattern</span>
            <span className="faint" style={{ fontSize: "0.82rem" }}>{type.pattern}</span>
          </div>
        ) : null}
      </section>

      {stage === 6 ? (
        <VsBreakdown vsi={vsi} onPickStep={(id) => (setStage(5), setSel(id))} />
      ) : (
        <>
      <section className="panel panel-body">
        <div className="scroll-x" tabIndex={0}>
          <div className="vs-layers" ref={wrapRef} style={{ minWidth: Math.max(900, cols * 122) }}>
            <svg className="vs-wires" aria-hidden="true">
              {wires.map((w, i) => (
                <g key={i} className={w.hot ? "hot" : ""}>
                  <path d={w.d} />
                  {w.dot ? <circle cx={w.dot[0]} cy={w.dot[1]} r={3.5} /> : null}
                </g>
              ))}
            </svg>
            <div className="vs-lane-label">1 · Operational value stream</div>
            <div className="vs-traveller" aria-hidden="true">
              <span />
            </div>
            <div className="vs-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
              <div>
                <div className="vs-above" />
                <div className="vs-actor" aria-hidden="true">
                  <Person />
                </div>
                <div className="vs-cap">
                  <Bolt />
                  <Click label="Trigger" value={vsi.trigger} onChange={(v) => set({ trigger: v })} />
                </div>
              </div>
              {vsi.steps.map((s, i) => (
                <div key={s.id} style={{ minWidth: 0 }}>
                  <div className="vs-above" title="Who performs this step">
                    <Click label={`People involved in ${s.name}`} value={s.people ?? ""} placeholder={s.actor === "customer" ? "" : "+ who"} onChange={(v) => (v ? setStep(s.id, { people: v }) : set({ steps: vsi.steps.map((x) => (x.id === s.id ? strip(x, ["people"]) : x)) }))} style={{ fontSize: "0.72rem" }} />
                  </div>
                  <div className="vs-actor" aria-hidden="true">
                    {s.actor === "customer" ? <Person /> : <Group />}
                  </div>
                  <button
                    className="vs-chev"
                    ref={(el) => void (el ? chevRef.current.set(s.id, el) : chevRef.current.delete(s.id))}
                    aria-pressed={sel === s.id}
                    title="Click to edit this step"
                    onClick={(e) => {
                      setSel(s.id);
                      setOpen({ kind: "step", id: s.id, anchor: at(e) });
                    }}
                  >
                    {s.name}
                  </button>
                  <button className="vs-insert" aria-label={`Add a step after ${s.name}`} title="Add a step here" onClick={(e) => setOpen({ kind: "step", id: addStepAfter(i), anchor: at(e) })}>
                    +
                  </button>
                </div>
              ))}
              <div>
                <div className="vs-above" />
                <div className="vs-actor" />
                <div className="vs-cap">
                  <Doc />
                  <Click label="Value delivered" value={vsi.value} onChange={(v) => set({ value: v, valueToEnterprise: v })} />
                </div>
              </div>
            </div>
            {!vsi.steps.length ? (
              <button className="btn small" onClick={(e) => setOpen({ kind: "step", id: addStepAfter(-1), anchor: at(e) })}>
                + First step
              </button>
            ) : null}

            {stage >= 2 ? (
              <>
                <div className="vs-lane-label">
                  2 · Solutions
                  <button className="vs-lane-add" onClick={(e) => { const id = uid("sys"); set({ systems: [...vsi.systems, { id, name: "New solution", stepIds: sel ? [sel] : [] }] }); setOpen({ kind: "system", id, anchor: at(e) }); }}>
                    + solution
                  </button>
                </div>
                <div className="vs-grid vs-sys-row" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoFlow: "row dense" }}>
                  {vsi.systems.map((s, i) => (
                    <button key={s.id} ref={(el) => void (el ? sysRef.current.set(s.id, el) : sysRef.current.delete(s.id))} className={`vs-bar vs-sys vs-clickbar ${dim([s.id])}`} style={{ gridColumn: `${sysCol.get(s.id) ?? cols} / span 1`, animationDelay: `${i * 80}ms` }} onClick={(e) => setOpen({ kind: "system", id: s.id, anchor: at(e) })} title={`Supports: ${s.stepIds.map((id) => vsi.steps.find((x) => x.id === id)?.name).filter(Boolean).join(", ") || "no operational step (delivered to the customer or used by the developers)"} · click to edit`}>
                      <b>{s.name}</b>
                      {s.note ? (
                        <>
                          <br />
                          <span className="muted">{s.note}</span>
                        </>
                      ) : null}
                      {!s.stepIds.length && !s.note ? <span className="faint"> · supports no step yet</span> : null}
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {stage >= 3 ? (
              <>
                <div className="vs-lane-label">
                  3 · People who develop and support the solutions
                  {vsi.sizing ? <span className="faint" style={{ textTransform: "none", letterSpacing: 0, fontFamily: "var(--font-body)" }}>Sized for {vsi.sizing.charAt(0).toLowerCase() + vsi.sizing.slice(1)} Hover a group for where its number comes from.</span> : null}
                  <button className="vs-lane-add" onClick={(e) => { const id = uid("grp"); set({ groups: [...vsi.groups, { id, people: 10, locations: "Location", function: "Development", systemIds: sel ? vsi.systems.filter((x) => x.stepIds.includes(sel)).map((x) => x.id) : [] }] }); setOpen({ kind: "group", id, anchor: at(e) }); }}>
                    + people
                  </button>
                </div>
                <div className="vs-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoFlow: "row dense" }}>
                  {vsi.groups.filter((g) => g.systemIds.length).map((g, i) => (
                    <button key={g.id} className={`vs-bar vs-people vs-clickbar ${dim(g.systemIds)}`} style={{ gridColumn: boxSpan(g.systemIds).replace(/span (\d+)/, (_m, n) => `span ${Math.max(1, Number(n))}`), animationDelay: `${i * 80}ms` }} onClick={(e) => setOpen({ kind: "group", id: g.id, anchor: at(e) })} title={`${g.basis ? `Sized from: ${g.basis}. ` : ""}Click to edit`}>
                      <span>
                        <b>{g.sizeTbd ? TBD : g.people}</b> {g.function ?? "people"}{g.locations ? ` · ${g.locations}` : ""}
                      </span>
                      <span className="mono" style={{ fontSize: "0.72rem" }}>
                        {vsi.systems.filter((s) => g.systemIds.includes(s.id)).map((s) => s.name.replace(/ system$/i, "")).join(" · ")}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {stage >= 4 ? (
              <>
                <div className="vs-lane-label">
                  4 · Development value streams
                  <button className="vs-lane-add" onClick={(e) => { const id = uid("dvs"); set({ devStreams: [...vsi.devStreams, { id, name: "New development value stream", systemIds: [] }] }); setOpen({ kind: "dvs", id, anchor: at(e) }); }}>
                    + development value stream
                  </button>
                </div>
                <div className="vs-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoFlow: "row dense" }}>
                  {vsi.devStreams.map((d, i) => {
                    const extra = vsi.groups.filter((g) => g.devStreamId === d.id && !g.systemIds.length);
                    const trains = vsi.arts.filter((a) => a.devStreamId === d.id);
                    return (
                      <div key={d.id} className={`vs-dvs-col ${dim(d.systemIds)}`} style={{ gridColumn: boxSpan(d.systemIds), animationDelay: `${i * 100}ms` }}>
                        <div className="vs-dvs-strip" ref={(el) => void (el ? dvsRef.current.set(d.id, el) : dvsRef.current.delete(d.id))} aria-hidden="true">
                          <span />
                          <span />
                          <span />
                          <span />
                        </div>
                        <button className="vs-clickbar vs-clickline vs-dvs-name" onClick={(e) => setOpen({ kind: "dvs", id: d.id, anchor: at(e) })} title="Click to edit">
                          <b>{d.name}</b> · {dvsSize(d.id)}
                          {d.note ? (
                            <>
                              <br />
                              <span className="muted" style={{ fontSize: "0.78rem" }}>{d.note}</span>
                            </>
                          ) : null}
                        </button>
                        <div className="row" style={{ gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                          {extra.map((g) => (
                            <button key={g.id} className="vs-people vs-mini-people" onClick={(e) => setOpen({ kind: "group", id: g.id, anchor: at(e) })} title="People the business solution needs · click to edit">
                              {g.sizeTbd ? TBD : g.people} {g.function ?? ""}{g.locations ? ` · ${g.locations}` : ""}
                            </button>
                          ))}
                          <button className="vs-mini-people vs-mini-add" onClick={(e) => { const id = uid("grp"); set({ groups: [...vsi.groups, { id, people: 5, locations: "Location", function: "Support", systemIds: [], devStreamId: d.id }] }); setOpen({ kind: "group", id, anchor: at(e) }); }} title="Add the people the full business solution needs: legal, marketing, support, operations">
                            + people
                          </button>
                        </div>
                        {stage >= 5 && !trains.length && vsi.arts.some((a) => a.systemIds.some((x) => d.systemIds.includes(x))) ? (
                          <span className="faint" style={{ fontSize: "0.75rem" }}>
                            Realised by {vsi.arts.filter((a) => a.systemIds.some((x) => d.systemIds.includes(x))).map((a) => a.name).join(", ")}
                            {dvsPeople(d.id) < 50 ? ": too small for a train of its own" : ""}
                          </span>
                        ) : null}
                        {stage >= 5 && trains.length ? (
                          <div className="vs-trains" aria-label={`Trains cut from ${d.name}`}>
                            {trains.map((a) => {
                              const fit = a.sizeTbd ? "tbd" : artFit(a.people);
                              return (
                                <button key={a.id} className={`vs-train ${fit}`} onClick={(e) => setOpen({ kind: "art", id: a.id, anchor: at(e) })} title={`${topologies.find((t) => t.id === a.topology)?.name ?? "Topology not decided"} · ${a.locations || "locations not set"} · click to edit`}>
                                  <span className="vs-train-tag">ART</span>
                                  <b>{a.name}</b>
                                  <span className="mono">{a.sizeTbd ? TBD : `${a.people} people`}</span>
                                  <span className="faint">{fit === "tbd" ? "size to confirm" : fit === "fits" ? "fits 50–125" : fit === "split" ? "above 125: split" : "below 50: merge"}</span>
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : null}
          </div>
        </div>

        {stage >= 5 ? (
          <>
            <div className="vs-lane-label">
              5 · ART design: 50 to 125 people each
              <button className="vs-lane-add" onClick={(e) => { const id = uid("art"); set({ arts: [...vsi.arts, { id, name: "New train", people: 80, locations: "", systemIds: [], topology: "stream-aligned", ...(vsi.devStreams[0] ? { devStreamId: vsi.devStreams[0].id } : {}) }] }); setOpen({ kind: "art", id, anchor: at(e) }); }}>
                + train
              </button>
            </div>
            <div className="row" style={{ gap: 10, fontSize: "0.78rem", marginBottom: 8 }}>
              {topologies.map((t) => (
                <span key={t.id} className="chip" title={t.blurb} style={{ textTransform: "none", letterSpacing: 0 }}>
                  {t.name}
                </span>
              ))}
              <span className="faint">Topologies: stream-aligned by default; platform, complicated subsystem and enabling where the solution calls for them.</span>
            </div>
            {vsi.arts.some((a) => a.devStreamId && vsi.devStreams.some((d) => d.id === a.devStreamId)) ? (
              <p className="faint" style={{ margin: "0 0 8px", fontSize: "0.82rem" }}>
                Each train hangs under the development value stream it is cut from, above. Below: every train with its size against the 50 to 125 band.
              </p>
            ) : null}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
              {vsi.arts.map((a, i) => {
                const fit = a.sizeTbd ? "tbd" : artFit(a.people);
                return (
                  <button key={a.id} className={`vs-bar card vs-clickbar ${dim(a.systemIds)}`} style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10, animationDelay: `${i * 90}ms`, textAlign: "left" }} onClick={(e) => setOpen({ kind: "art", id: a.id, anchor: at(e) })} title="Click to edit">
                    <div className="row" style={{ justifyContent: "space-between" }}>
                      <b style={{ fontFamily: "var(--font-display)", fontSize: "1.05rem" }}>{a.name}</b>
                      <span className="mono">{a.sizeTbd ? TBD : `${a.people} people`}</span>
                    </div>
                    <span className="faint" style={{ fontSize: "0.75rem" }}>
                      {topologies.find((t) => t.id === a.topology)?.name ?? "Topology not decided"}
                      {a.devStreamId ? ` · ${vsi.devStreams.find((d) => d.id === a.devStreamId)?.name ?? ""}` : ""}
                    </span>
                    {a.note ? <span style={{ fontSize: "0.85rem", lineHeight: 1.35 }}>{a.note}</span> : null}
                    <div className="vs-meter" role="img" aria-label={a.sizeTbd ? "Size not confirmed yet; the healthy band is 50 to 125" : `${a.people} people; the healthy band is 50 to 125`}>
                      <div className="band" />
                      {a.sizeTbd ? null : <div className="mark" style={{ left: `calc(${Math.min(100, (a.people / 175) * 100).toFixed(1)}% - 2px)`, background: fit === "fits" ? "var(--ink)" : "var(--signal)" }} />}
                    </div>
                    <span className="faint" style={{ fontSize: "0.82rem" }}>
                      {a.locations || (a.sizeTbd ? "Locations TBD" : "Locations not set")}
                    </span>
                    <span className="chip" style={{ alignSelf: "flex-start", textTransform: "none", letterSpacing: 0, whiteSpace: "normal", fontFamily: "var(--font-body)", lineHeight: 1.3, background: fit === "tbd" ? "var(--paper-2, #eef1f4)" : fit === "fits" ? "var(--ok-soft)" : "var(--signal-soft)", color: "var(--ink)" }}>
                      {fit === "tbd" ? "Size to confirm: no marker until the headcount is known" : fit === "fits" ? "Fits the 50 to 125 band" : fit === "split" ? "Above 125: split, or run a Solution Train" : "Below 50: merge with a neighbour"}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : null}
      </section>

      <section className="panel panel-body" aria-live="polite" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div className="stack" style={{ gap: 4 }}>
          <span className="eyebrow">Selected step</span>
          <b>{vsi.steps.find((s) => s.id === sel)?.name ?? "None"}</b>
          <span className="faint" style={{ fontSize: "0.8rem" }}>{vsi.steps.find((s) => s.id === sel)?.people ?? ""}</span>
        </div>
        <div className="stack" style={{ gap: 4 }}>
          <span className="eyebrow">Solutions</span>
          <span>{impact?.systems.map((s) => s.name).join(", ") || "None"}</span>
        </div>
        <div className="stack" style={{ gap: 4 }}>
          <span className="eyebrow">People who change it</span>
          <span>{impact && impact.groups.some((g) => g.sizeTbd) ? `${impact.groups.map((g) => g.function ?? "people").join(", ")}: ${TBD}` : impact && impact.people ? `${impact.people} in ${impact.groups.map((g) => g.locations).join(", ")}` : "None"}</span>
        </div>
        <div className="stack" style={{ gap: 4 }}>
          <span className="eyebrow">Read-out</span>
          <span>{impact?.verdict ?? "Pick a step."}</span>
        </div>
      </section>
        </>
      )}

      {issues.length ? (
        <section className="notice warn stack" style={{ gap: 4 }}>
          <b>What the facilitator would flag</b>
          {issues.map((i) => (
            <span key={`${i.kind}-${i.ref}`}>{i.message}</span>
          ))}
        </section>
      ) : (
        <div className="notice ok">
          {vsi.arts.some((a) => a.sizeTbd) || vsi.groups.some((g) => g.sizeTbd)
            ? "Every step has a solution, every solution has people and a train. Some sizes are still to confirm: check each train against 50 to 125 once they are known."
            : "Every step has a solution, every solution has people and a train, and every train fits 50 to 125."}
        </div>
      )}
      {editor}
    </>
  );
}

function Person() {
  return (
    <span style={{ width: 34, height: 34, borderRadius: "50%", border: "3px solid #9cbf3c", display: "inline-flex", alignItems: "center", justifyContent: "center", background: "#fff" }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#2b3640" aria-hidden="true">
        <circle cx="12" cy="7.5" r="4" />
        <path d="M4 22c0-4.6 3.6-8 8-8s8 3.4 8 8z" />
      </svg>
    </span>
  );
}
function Group() {
  return (
    <svg width="48" height="30" viewBox="0 0 52 32" fill="currentColor" aria-hidden="true">
      <circle cx="10" cy="7" r="4" />
      <path d="M4 30v-9a6 6 0 0 1 12 0v9z" />
      <circle cx="26" cy="6" r="4.5" />
      <path d="M19 30v-10a7 7 0 0 1 14 0v10z" />
      <circle cx="42" cy="7" r="4" />
      <path d="M36 30v-9a6 6 0 0 1 12 0v9z" />
    </svg>
  );
}
function Bolt() {
  return (
    <svg width="40" height="30" viewBox="0 0 44 34" fill="none" aria-hidden="true">
      <path d="M2 10h14M5 17h11M8 24h8" stroke="currentColor" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 1 19 19h9l-4 14 15-20h-9l4-12z" fill="#2f6b84" />
    </svg>
  );
}
function Doc() {
  return (
    <svg width="30" height="34" viewBox="0 0 34 38" fill="none" aria-hidden="true">
      <rect x="6" y="2" width="24" height="30" rx="3" stroke="#9cbf3c" strokeWidth="2.5" fill="#fff" />
      <path d="M18 8v12" stroke="#2b3640" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="9" cy="30" r="7" fill="#2f6b84" />
      <path d="m5.8 30 2.2 2.2 4-4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

