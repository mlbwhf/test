import { describe, expect, it } from "vitest";
import { parseSprint, sprintIteration } from "./sprints.js";

describe("parseSprint", () => {
  it("reads PI and iteration from common sprint names", () => {
    expect(parseSprint("Q4.26.S1")).toEqual({ pi: "Q4.26", iter: 1, ip: false });
    expect(parseSprint("Q4.26.IP")).toEqual({ pi: "Q4.26", iter: null, ip: true });
    expect(parseSprint("PI 26.4 - Sprint 3")).toEqual({ pi: "PI 26.4", iter: 3, ip: false });
    expect(parseSprint("Rocket PI3 It 2")).toEqual({ pi: "Rocket PI3", iter: 2, ip: false });
    expect(parseSprint("PI 7 Innovation and Planning")).toEqual({ pi: "PI 7", iter: null, ip: true });
  });
  it("does not guess", () => {
    expect(parseSprint("")).toBeNull();
    expect(parseSprint("Backlog")).toBeNull();
    expect(parseSprint("Sprint 4")).toBeNull();
  });
  it("places a sprint in a PI", () => {
    expect(sprintIteration("Q4.26.S2", "Q4.26", 5)).toBe(2);
    expect(sprintIteration("Q4.26.IP", "q4.26", 5)).toBe(5);
    expect(sprintIteration("Q1.27.S2", "Q4.26", 5)).toBeNull();
    expect(sprintIteration("Q4.26.S9", "Q4.26", 5)).toBeNull();
  });
});
