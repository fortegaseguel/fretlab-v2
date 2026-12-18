import { describe, it, expect } from "vitest";
import { buildDegrees, foundationExample, scaleOptions } from "./scale-foundations";
import { pc } from "./theory";
const major = [0, 2, 4, 5, 7, 9, 11];
describe("scale foundations", () => {
  it("derives major triads", () =>
    expect(buildDegrees(0, major, 3).map((d) => d.quality)).toEqual([
      "major",
      "minor",
      "minor",
      "major",
      "major",
      "minor",
      "dim",
    ]));
  it("derives major sevenths", () =>
    expect(buildDegrees(0, major, 4).map((d) => d.quality)).toEqual([
      "maj7",
      "m7",
      "m7",
      "maj7",
      "7",
      "m7",
      "m7b5",
    ]));
  it("derives thirds and sixths", () => {
    expect(buildDegrees(0, major, 2, 3).map((d) => d.intervals[1])).toEqual([4, 3, 3, 4, 4, 3, 3]);
    expect(buildDegrees(0, major, 2, 6).map((d) => d.intervals[1])).toEqual([9, 9, 8, 9, 9, 8, 8]);
  });
  it("keeps all 21 scales and their structures in their source collection", () => {
    expect(scaleOptions.length).toBe(21);
    for (const s of scaleOptions) {
      expect(s.notes[0]).toBe(0);
      for (const k of ["scale", "intervals", "triads", "sevenths", "arpeggios"] as const) {
        const e = foundationExample(0, s.notes, k);
        expect(e.beats).toBeGreaterThanOrEqual(16);
        expect(
          e.attacks.every(
            (a) => a.beat + a.duration <= e.beats && a.notes.every((n) => s.notes.includes(pc(n))),
          ),
        ).toBe(true);
      }
    }
  });
});
