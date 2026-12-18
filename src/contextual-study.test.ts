import { describe, it, expect } from "vitest";
import { studyMap, contextualIntervals } from "./contextual-study";
import { formulas } from "./harmonic-map";
import { fingerPhrase } from "./music";
describe("contextual study", () => {
  it("generates four bars with real harmonic targets", () => {
    const map = studyMap("soul", 0, 16, 480);
    const options = {
      map,
      root: 0,
      length: 16,
      step: 480,
      allowed: [3, 4, 6] as (3 | 4 | 6)[],
      min: 0,
      max: 12,
      policy: { maxSpan: 2 },
      direction: "above" as const,
      seed: 42,
    };
    const g = contextualIntervals(options);
    expect(new Set(g.degrees)).toEqual(new Set(options.allowed));
    expect(fingerPhrase(g.notes, 0, 12, options.policy)).toHaveLength(16);
    for (let i = 0; i < 16; i += 4) {
      const chord = map[i / 4];
      const tones = formulas[chord.quality].map((n) => (chord.root + n) % 12);
      expect(g.notes[i].some((n) => tones.includes(n % 12))).toBe(true);
    }
    expect(g).toEqual(contextualIntervals(options));
  });
});
