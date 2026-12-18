import { describe, it, expect } from "vitest";
import { extendExample, nearestRegion, type Example } from "./guided-material";
import { handSpan } from "./music";
const e: Example = {
  title: "test",
  intention: "",
  attacks: [{ notes: [60, 69], beat: 0, duration: 1 }],
  chords: [{ start: 0, end: 480, root: 9, quality: "minor", origin: "pedagogical" }],
  meter: 4,
  root: 0,
  beats: 1,
};
describe("guided region", () => {
  it("extends short examples to four complete bars", () => {
    const x = extendExample(e);
    expect(x.beats).toBe(16);
    expect(x.attacks.map((a) => a.beat)).toEqual([0, 4, 8, 12]);
    expect(x.chords.at(-1)?.end).toBe(7680);
  });
  it("preserves longer examples", () => {
    const x = { ...e, beats: 20 };
    expect(extendExample(x)).toBe(x);
  });
  it("finds compact skipped-string sixth", () => {
    const p = nearestRegion([[60, 69]], 0, 2, { stringPolicy: "skip", maxSpan: 1 });
    expect(p).not.toBeNull();
    expect(p!.path[0].every((f) => f.fret >= p!.min && f.fret <= p!.max)).toBe(true);
    expect(Math.abs(p!.path[0][0].string - p!.path[0][1].string)).toBeGreaterThan(1);
    expect(handSpan(p!.path[0])).toBeLessThanOrEqual(1);
  });
  it("never relaxes single-string restriction", () =>
    expect(nearestRegion([[60, 69]], 0, 24, { strings: [1], stringPolicy: "skip" })).toBeNull());
});
