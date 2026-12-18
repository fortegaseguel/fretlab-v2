import { describe, it, expect } from "vitest";
import { cadenceStudies, designedCadence } from "./cadence-studies";
import { plans, progressionExample } from "./progression-study";
import { resolutionOptions } from "./resolution-study";
import { fingerPhrase } from "./music";
import { pc } from "./theory";
describe("cuatro progresiones de referencia", () => {
  it("produce 12 interpretaciones distintas y transportables", () => {
    expect(cadenceStudies.map((s) => s.id)).toEqual(["cadence", "tonicMinor", "jazz", "minor"]);
    for (const s of cadenceStudies) {
      expect(plans[s.id].chords).toEqual(s.chords);
      const signatures = new Set<string>();
      for (let v = 0; v < 3; v++) {
        const e = designedCadence(s.id, 0, v);
        signatures.add(JSON.stringify(e.attacks));
        for (let root = 0; root < 12; root++) {
          const transposed = progressionExample(s.id, "designed", root, v);
          expect(transposed.beats).toBe(16);
          expect(transposed.chords.length).toBe(4);
          expect(transposed.chords.map((h) => h.root)).toEqual(s.chords.map(([n]) => pc(root + n)));
          expect(
            transposed.attacks.every(
              (a, i) =>
                a.beat >= 0 &&
                a.beat + a.duration <= 16 &&
                (i === 0 || a.beat >= transposed.attacks[i - 1].beat + transposed.attacks[i - 1].duration),
            ),
          ).toBe(true);
          expect(transposed.attacks.map((a) => a.notes[0] - root)).toEqual(e.attacks.map((a) => a.notes[0]));
          expect(
            [0, -12, 12, -24].some(
              (o) =>
                fingerPhrase(
                  transposed.attacks.map((a) => a.notes.map((n) => n + o)),
                  0,
                  12,
                  { maxSpan: 3 },
                ).length === transposed.attacks.length,
            ),
          ).toBe(true);
        }
      }
      expect(signatures.size).toBe(3);
    }
  });
  it("explica las resoluciones del dominante en ambos sentidos", () => {
    const e = designedCadence("jazz", 0, 0),
      a = e.chords[1],
      b = e.chords[2];
    expect(resolutionOptions(a, b)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ from: "B", to: "C", distance: 1 }),
        expect.objectContaining({ from: "F", to: "E", distance: -1 }),
      ]),
    );
    expect(resolutionOptions(b, a)).toEqual(
      expect.arrayContaining([expect.objectContaining({ from: "C", to: "B", distance: -1 })]),
    );
  });
});

it("names the resolutions in the key of the lesson", () => {
  const span = (root: number) => ({
    root,
    quality: "maj7" as const,
    start: 0,
    end: 1,
    origin: "pedagogical" as const,
  });
  const notes = resolutionOptions(span(0), span(8), 0).map((r) => r.to);
  expect(notes).toContain("A♭");
  expect(notes).toContain("E♭");
  expect(notes.join()).not.toContain("♯");
});
