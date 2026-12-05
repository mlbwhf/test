import { describe, expect, it } from "vitest";
import { atLocalMinutes, localMinutes } from "./zoned.js";

describe("daily hours in a time zone", () => {
  it("reads and sets wall-clock time on both sides of a clock change", () => {
    const winter = new Date("2027-01-12T14:00:00Z"); // 9:00 in Toronto (UTC-5)
    const summer = new Date("2027-07-12T13:00:00Z"); // 9:00 in Toronto (UTC-4)
    expect(localMinutes(winter, "America/Toronto")).toBe(540);
    expect(localMinutes(summer, "America/Toronto")).toBe(540);
    expect(atLocalMinutes(winter, 18 * 60, "America/Toronto").toISOString()).toBe("2027-01-12T23:00:00.000Z");
    expect(atLocalMinutes(summer, 18 * 60, "America/Toronto").toISOString()).toBe("2027-07-12T22:00:00.000Z");
    // 22:30 in Toronto is already the next day in UTC; the local day is the one kept.
    expect(atLocalMinutes(new Date("2027-01-13T03:30:00Z"), 9 * 60, "America/Toronto").toISOString()).toBe("2027-01-12T14:00:00.000Z");
  });
});
