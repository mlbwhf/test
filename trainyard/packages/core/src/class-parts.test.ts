import { describe, expect, it } from "vitest";
import { CLASS_PARTS, partOfLesson } from "./class-parts.js";
import { CLASSES, classBoard } from "./classes.js";

describe("class parts", () => {
  it("splits SPC into Leading SAFe (1-7) and Implementing SAFe (8-15)", () => {
    const parts = CLASS_PARTS.spc!;
    expect(parts.map((p) => p.title)).toEqual(["Leading SAFe", "Implementing SAFe"]);
    expect(partOfLesson(parts, 1)).toBe(0);
    expect(partOfLesson(parts, 7)).toBe(0);
    expect(partOfLesson(parts, 8)).toBe(1);
    expect(partOfLesson(parts, 15)).toBe(1);
    expect(partOfLesson(parts, 16)).toBe(-1);
  });
  it("puts the parts on the SPC board and nowhere else", () => {
    const spc = CLASSES.find((c) => c.id === "spc")!;
    expect(classBoard(spc).fields?.parts).toEqual(CLASS_PARTS.spc);
    const other = CLASSES.find((c) => !CLASS_PARTS[c.id])!;
    expect(classBoard(other).fields?.parts).toBeUndefined();
  });
});
