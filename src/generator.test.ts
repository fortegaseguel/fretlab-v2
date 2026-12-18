import { describe, it, expect } from "vitest";
import { generateIntervals, type GeneratorOptions } from "./generator";
import { fingerPhrase, handSpan, voicings } from "./music";
const config: GeneratorOptions = {
  root: 0,
  min: 3,
  max: 8,
  allowed: [3, 4, 6],
  length: 12,
  direction: "above",
  style: "motif",
  policy: { maxSpan: 2, allowOpen: false },
  seed: 123,
};
describe("regional generator", () => {
  it("uses every selected degree and only valid positions", () => {
    const g = generateIntervals(config);
    expect(new Set(g.degrees)).toEqual(new Set(config.allowed));
    expect(g.notes).toHaveLength(12);
    const path = fingerPhrase(g.notes, 3, 8, config.policy);
    expect(path).toHaveLength(12);
    path.forEach((v, i) => {
      expect(handSpan(v)).toBeLessThanOrEqual(2);
      expect(new Set(v.map((p) => p.string)).size).toBe(v.length);
      v.forEach((p, j) => {
        expect(p.fret).toBeGreaterThanOrEqual(3);
        expect(p.fret).toBeLessThanOrEqual(8);
        expect([64, 59, 55, 50, 45, 40][p.string - 1] + p.fret).toBe(g.notes[i][j]);
      });
    });
  });
  it("reproduces a seed", () => expect(generateIntervals(config)).toEqual(generateIntervals(config)));
  it("forces skipped strings", () => {
    const o = { ...config, allowed: [6] as const };
    const g = generateIntervals({ ...o, allowed: [6], policy: { maxSpan: 1, stringPolicy: "skip" } });
    const p = fingerPhrase(g.notes, 3, 8, { maxSpan: 1, stringPolicy: "skip" });
    expect(p).toHaveLength(g.notes.length);
    p.forEach((v) => expect(Math.abs(v[0].string - v[1].string)).toBeGreaterThan(1));
  });
  it("reports impossible selections", () =>
    expect(() => generateIntervals({ ...config, allowed: [6], policy: { strings: [1] } })).toThrow());
  it("separates adjacent and skipped voicings", () => {
    expect(
      voicings([60, 69], 0, 12, { stringPolicy: "skip" }).every(
        (v) => Math.abs(v[0].string - v[1].string) > 1,
      ),
    ).toBe(true);
  });
});
