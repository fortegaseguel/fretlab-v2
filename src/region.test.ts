import { describe, expect, it } from "vitest";
import { advancedCatalog } from "./advanced-catalog";
import { advancedStudies } from "./advanced-studies";
import { tapRegion } from "./components/Region";
import { realize, type Example } from "./guided-material";

const examples: Example[] = [
  ...Object.values(advancedCatalog).flatMap((units) => units.flatMap((u) => u.examples)),
  ...Object.values(advancedStudies).flat(),
];
const policy = { maxSpan: 3, maxReach: 4 };
const pcs = (notes: number[]) => [...new Set(notes.map((n) => n % 12))].sort((a, b) => a - b).join();

// Every example is fingered several times, which is slow on a busy machine.
describe("region asked by the student", { timeout: 30000 }, () => {
  it("a tap brings the nearest edge: 0–12 becomes 5–10 in two taps", () => {
    expect(tapRegion(5, 0, 12)).toEqual([5, 12]);
    expect(tapRegion(10, 5, 12)).toEqual([5, 10]);
    expect(tapRegion(3, 5, 10)).toEqual([3, 10]);
    expect(tapRegion(14, 5, 10)).toEqual([5, 14]);
  });
  for (const [min, max] of [
    [5, 10],
    [7, 12],
  ])
    it(`keeps the hand between ${min} and ${max}`, () => {
      let inside = 0,
        all = 0;
      for (const e of examples) {
        const m = realize(e, min, max, policy);
        const frets = m.score.events.map((x) => x.fret!);
        // Only what cannot be played there may leave it.
        const away = frets.filter((f) => f < min || f > max).length;
        expect(away / frets.length, e.title).toBeLessThan(0.35);
        all += frets.length;
        inside += frets.length - away;
        // The harmony is never touched.
        const at = (tick: number) => m.score.events.filter((x) => x.startTick === tick).map((x) => x.pitch!);
        for (const a of e.attacks)
          if (a.notes.length > 2 && !a.technique)
            expect(pcs(at(Math.round(a.beat * 480))), e.title).toBe(pcs(a.notes));
      }
      expect(inside / all).toBeGreaterThan(0.97);
    });
  it("moves to other positions in another key", () => {
    for (const e of examples) {
      const where = (delta: number) =>
        realize(e, 0, 12, policy, delta)
          .score.events.map((x) => x.string + ":" + x.fret)
          .join();
      expect(where(5), e.title).not.toBe(where(0));
    }
  });
});
