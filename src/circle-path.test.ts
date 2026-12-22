import { describe, expect, it } from "vitest";
import {
  circleMove,
  circlePoints,
  circleProgressions,
  circleSteps,
  circleWorthy,
  numeral,
} from "./circle-path";
import type { HarmonySpan } from "./harmonic-map";

const h = (root: number, quality: HarmonySpan["quality"], i = 0): HarmonySpan => ({
  root,
  quality,
  start: i * 480,
  end: (i + 1) * 480,
  origin: "pedagogical",
});
describe("circle of fifths in degrees", () => {
  it("names chords by degree, lower case when minor", () => {
    expect(numeral(h(2, "m7"), 0)).toBe("ii");
    expect(numeral(h(7, "7"), 0)).toBe("V");
    expect(numeral(h(8, "major"), 0)).toBe("♭VI");
    expect(numeral(h(3, "m7"), 3)).toBe("i");
  });
  it("a fifth down is one step left, toward home", () => {
    expect(circleMove(h(7, "7"), h(0, "maj7"), 0).steps).toBe(-1);
    expect(circleMove(h(0, "major"), h(7, "major"), 0).steps).toBe(1);
    expect(circleMove(h(1, "7"), h(0, "maj7"), 0).steps).toBe(5);
    expect(Math.abs(circleMove(h(7, "7"), h(1, "7"), 0).steps)).toBe(6);
  });
  it("iii–vi–ii–V–I walks four steps left in any key", () => {
    for (const tonic of [0, 5, 10]) {
      const p = circleProgressions(tonic).find((q) => q.name === "iii–vi–ii–V–I")!;
      expect(circleSteps(p.harmony, tonic).map((s) => s.steps)).toEqual([-1, -1, -1, -1]);
      expect(circlePoints(p.harmony, tonic).map((q) => q.label)).toEqual(["iii", "vi", "ii", "V", "I"]);
    }
  });
  it("borrowed chords sit on the dark side", () => {
    const p = circleProgressions(0).find((q) => q.name === "Préstamos oscuros")!;
    expect(circlePoints(p.harmony, 0).every((q) => q.index === 0 || q.index > 6)).toBe(true);
  });
  it("needs three roots to be worth drawing", () => {
    expect(circleWorthy([h(0, "major"), h(7, "7", 1)])).toBe(false);
    expect(circleWorthy([h(0, "major"), h(5, "major", 1), h(7, "7", 2)])).toBe(true);
  });
});
