"use client";
// Problem-solving workshop, boxes 1 and 4: the problem reads as one statement, the way the course
// slide shows it ("Anatomy of a well-defined problem"), with What, When, Where and Impact as small
// callouts above the part they name. Each part is edited in place; Enter or clicking away saves.
import type React from "react";

type Field = { label: string; ph: string; key: string; v: string; bg: string; save: (e: React.FocusEvent<HTMLTextAreaElement>) => void };

export function ProblemStatement({ fields, size }: { fields: Field[]; size: "board" | "step" }) {
  const board = size === "board";
  const font = board ? "500 0.84cqw/2.25 'Helvetica Neue',Helvetica,Arial" : "500 17px/2.6 'Helvetica Neue',Helvetica,Arial";
  const tag = board ? "700 0.52cqw/1 'Helvetica Neue',Helvetica,Arial" : "700 11px/1 'Helvetica Neue',Helvetica,Arial";
  const part = (f: Field) => (
    <span key={f.label} className="ps-part" style={{ ["--ps-bg" as string]: f.bg }}>
      <span className="ps-tag" style={{ font: tag }} aria-hidden="true">{f.label}</span>
      <span
        key={f.key}
        className="ps-text"
        role="textbox"
        aria-label={f.label}
        tabIndex={0}
        contentEditable="plaintext-only"
        suppressContentEditableWarning
        data-ph={f.ph}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
        onBlur={(e) => {
          const value = (e.currentTarget.innerText || "").replace(/\s+/g, " ").trim();
          if (value !== f.v.trim()) f.save({ target: { value } } as unknown as React.FocusEvent<HTMLTextAreaElement>);
        }}
      >
        {f.v}
      </span>
    </span>
  );
  const main = fields.filter((f) => f.label !== "Impact"), impact = fields.find((f) => f.label === "Impact");
  return (
    <div className="ps" style={{ font, color: "#0d1815" }}>
      <p>{main.map((f, i) => [i ? " " : null, part(f)])}</p>
      {impact ? <p>{part(impact)}</p> : null}
    </div>
  );
}
