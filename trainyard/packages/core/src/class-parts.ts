// A class that runs as two courses back to back (Implementing SAFe is Leading SAFe, then the
// SPC chapters) is shown in parts: each part names its lessons by number, and the class board
// groups its train, its lesson list and its slide menu by part.

export interface ClassPart {
  /** "Leading SAFe". */
  title: string;
  /** First and last lesson number in the part, inclusive. */
  from: number;
  to: number;
  /** When it runs, as the trainer would say it ("Days 1–2"). */
  days?: string;
}

/** Parts per built-in class id. */
export const CLASS_PARTS: Record<string, ClassPart[]> = {
  spc: [
    { title: "Leading SAFe", from: 1, to: 7, days: "Days 1–2" },
    { title: "Implementing SAFe", from: 8, to: 15, days: "Days 3–4" },
  ],
};

/** The part a lesson number falls in, or -1 (the Welcome area, or a class without parts). */
export const partOfLesson = (parts: ClassPart[], n: number): number => parts.findIndex((p) => n >= p.from && n <= p.to);
