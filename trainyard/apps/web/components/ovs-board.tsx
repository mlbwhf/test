"use client";

// Implementing SAFe lesson 9 on the class board: the value stream identification template from
// the value streams page, one per group (the frame's state). It opens with the question every
// identification starts from, which kind of operational value stream this is: the four SAFe
// types or another the group names. Each exercise of the lesson opens the template on its own
// workshop step (config.stage); they share one identification (config.shared).

import { useState } from "react";
import { ART_TOPOLOGIES, OVS_TYPES, identificationFromType, type OvsType } from "@trainyard/core";
import { IdentifyView, type Vsi } from "@/components/vs-identify";
import type { BoardProps } from "@/components/exercise-boards";

const OTHER = "other";

/** The four built-in types, then the group's own. */
function typesWith(other: string): OvsType[] {
  const own: OvsType = {
    id: OTHER,
    name: other.trim() || "Other",
    blurb: "A kind of operational value stream of your own.",
    pattern: "",
    example: { name: "", description: "", customers: "", trigger: "", valueToEnterprise: "", valueToCustomer: "", steps: [] },
  };
  return [...OVS_TYPES, own];
}

/** An empty template of the chosen type, with a first step to click and rename. */
function blank(type: string, now: string): Vsi {
  return { id: "class-vsi", name: "", type, description: "", customers: "", trigger: "", value: "", valueToEnterprise: "", valueToCustomer: "", steps: [{ id: "step-1", name: "First step", actor: "customer" }], systems: [], groups: [], devStreams: [], arts: [], updatedAt: now };
}

export function OvsBoard({ config, st, op, readOnly }: BoardProps) {
  const vsi = st.vsi && typeof st.vsi === "object" ? (st.vsi as Vsi) : null;
  const other = typeof st.other === "string" ? st.other : "";
  const stage = typeof config.stage === "number" ? config.stage : 1;
  const [pick, setPick] = useState("");
  const [own, setOwn] = useState(other);
  const types = typesWith(vsi ? other : own);
  const chosen = types.find((t) => t.id === pick);
  const save = (v: Vsi | null) => op({ key: "vsi", op: "set", value: v });

  // A class that brings its own case (SAFe for Architects: TTC's Autonomous Delivery Program) skips
  // the type question and starts from that value stream, steps and example systems in place.
  const seed = config.seed && typeof config.seed === "object" ? (config.seed as Vsi) : null;
  if (!vsi && seed) {
    return (
      <section className="ovs-q" aria-label="The case's operational value stream">
        <span className="ovs-q-k">THE CASE</span>
        <h3>{seed.name}</h3>
        {seed.description ? <p className="ovs-q-sub">{seed.description}</p> : null}
        <p className="ovs-q-sub">Steps: {seed.steps.map((x) => x.name).join(" → ")}</p>
        <div className="ovs-q-go">
          <button className="btn primary" disabled={readOnly} onClick={() => save({ ...seed, updatedAt: new Date().toISOString() })}>
            Open the value stream ▸
          </button>
        </div>
      </section>
    );
  }

  if (!vsi) {
    const start = (example: boolean) => {
      if (!chosen || readOnly) return;
      if (pick === OTHER) op({ key: "other", op: "set", value: own.trim() });
      const now = new Date().toISOString();
      save(example && chosen.example.steps.length ? { ...identificationFromType(chosen, "class-vsi", now) } : blank(pick, now));
    };
    return (
      <section className="ovs-q" aria-label="Operational value stream type">
        <span className="ovs-q-k">QUESTION 1 OF THE TEMPLATE</span>
        <h3>Which type of operational value stream is your group identifying?</h3>
        <p className="ovs-q-sub">Pick the one closest to the context you chose. It sets the template’s Type and the pattern the development value streams usually follow.</p>
        <label className="ovs-q-sel">
          <span>Type</span>
          <select className="select" value={pick} onChange={(e) => setPick(e.target.value)} disabled={readOnly} aria-label="Operational value stream type">
            <option value="">Choose a type…</option>
            {types.map((t, i) => (
              <option key={t.id} value={t.id}>
                {i + 1}. {t.id === OTHER ? "Other (name your own)" : `${t.name} operational value stream`}
              </option>
            ))}
          </select>
        </label>
        <div className="ovs-q-types">
          {types.map((t, i) => (
            <button key={t.id} type="button" className={`ovs-q-type${pick === t.id ? " on" : ""}`} onClick={() => setPick(t.id)} disabled={readOnly} aria-pressed={pick === t.id}>
              <b>
                <i>{i + 1}</i>
                {t.id === OTHER ? "Other" : t.name}
              </b>
              <span>{t.id === OTHER ? "None of the four fits: name your own kind of operational value stream." : t.blurb}</span>
              {t.example.name ? <small>Example: {t.example.name}</small> : null}
            </button>
          ))}
        </div>
        {pick === OTHER ? (
          <label className="ovs-q-own">
            <span>Name your type</span>
            <input className="input" value={own} onChange={(e) => setOwn(e.target.value)} placeholder="e.g. Patient care episode, Public permit, Research grant" disabled={readOnly} />
          </label>
        ) : null}
        <div className="ovs-q-go">
          <button className="btn primary" disabled={!chosen || readOnly || (pick === OTHER && !own.trim())} onClick={() => start(false)}>
            Start the template with our own context ▸
          </button>
          {chosen?.example.steps.length ? (
            <button className="btn" disabled={readOnly} onClick={() => start(true)}>
              Start from the {chosen.name} example ({chosen.example.name})
            </button>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <div className="ovs-board">
      <div className="ovs-board-bar">
        <span>
          <span className="ovs-q-k">TYPE</span> <b>{types.find((t) => t.id === vsi.type)?.name ?? "Not set"}</b> operational value stream
        </span>
        {!readOnly ? (
          <button className="btn small ghost" onClick={() => { if (window.confirm("Clear your group’s template and start again from the type question?")) { save(null); setPick(vsi.type ?? ""); } }} title="Clears this group’s template and asks the type question again">
            Start over
          </button>
        ) : null}
      </div>
      <IdentifyView vsi={vsi} types={types} topologies={ART_TOPOLOGIES} stage0={stage} embedded onChange={(v) => (readOnly ? undefined : save({ ...v, updatedAt: new Date().toISOString() }))} />
    </div>
  );
}
