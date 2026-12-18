import { describe, expect, it } from "vitest";
import { assignFingers, diagnose, FingeringError, revoice, widen } from "./fingering";
import {
  chordSupport,
  realize,
  originalLevels,
  originalExample,
  applyVariant,
  type Example,
} from "./guided-material";
import { progressionExample } from "./progression-study";
import { handSpan, voicings } from "./music";

const line = (notes: number[][], root = 0): Example => ({
  title: "t",
  intention: "",
  attacks: notes.map((ns, i) => ({ notes: ns, beat: i, duration: 1 })),
  chords: [{ start: 0, end: notes.length * 480, root, quality: "major", origin: "pedagogical" }],
  meter: 4,
  root,
  beats: notes.length,
});

describe("fingering engine", () => {
  it("starts compact and widens only when needed, reporting the opening", () => {
    const easy = realize(line([[60], [62], [64]]), 0, 12, { maxSpan: 3, maxReach: 4 });
    expect(easy.fingering!.span).toBe(3);
    // C–E♭–F (close cluster) needs five frets
    const wide = realize(line([[60, 63, 65]]), 0, 12, { maxSpan: 3, maxReach: 4 });
    expect(wide.fingering!.span).toBe(4);
    for (const e of wide.score.events) expect(e.fret).toBeGreaterThanOrEqual(0);
  });
  it("never opens the hand beyond the allowed reach: re-voices (reported) or explains", () => {
    const m = realize(line([[60, 63, 65]]), 0, 12, { maxSpan: 3, maxReach: 3 });
    expect(m.fingering!.span).toBe(3);
    expect(m.fingering!.revoiced.length).toBe(1);
    expect(Math.max(...m.score.events.map((e) => e.pitch!))).toBe(65 + (m.registerShift ?? 0));
    // two notes cannot be re-voiced: the engine explains instead of stretching
    try {
      realize(line([[65, 69]], 5), 0, 12, { maxSpan: 3, maxReach: 3, stringPolicy: "skip" });
      throw new Error("should not finger");
    } catch (e) {
      expect(e).toBeInstanceOf(FingeringError);
      const d = (e as FingeringError).diagnosis;
      expect(d.message).toContain("compás 1, tiempo 1");
      expect(d.fixes.length).toBeGreaterThan(0);
    }
  });
  it("respects a skip-string requirement and proposes the alternatives", () => {
    const d = diagnose([[65, 69]], { maxSpan: 3, stringPolicy: "skip" }, 4, "auto", [0], 4, 5);
    expect(d.message).toContain("F–A");
    expect(d.fixes.map((f) => f.label)).toEqual(["Quitar el salto de cuerda", "Permitir hasta 6 trastes"]);
    expect(() =>
      realize(line([[65, 69]], 5), 0, 12, { maxSpan: 3, maxReach: 4, stringPolicy: "skip" }),
    ).toThrow(FingeringError);
  });
  it("respects disabled strings (AC-05)", () => {
    const m = realize(line([[60], [64], [67], [72]]), 0, 12, { maxSpan: 3, maxReach: 4, strings: [1, 2, 3] });
    // events use 0-based string index from the low string: strings 1–3 (high) are indices 3–5
    for (const e of m.score.events) expect(e.string).toBeGreaterThanOrEqual(3);
  });
  it("assigns one finger per fret from the hand position and marks stretches", () => {
    expect(
      assignFingers(
        [
          { string: 1, fret: 5 },
          { string: 2, fret: 7 },
          { string: 3, fret: 0 },
          { string: 4, fret: 9 },
        ],
        5,
      ),
    ).toEqual([
      { finger: 1, stretch: false },
      { finger: 3, stretch: false },
      { finger: 0, stretch: false },
      { finger: 4, stretch: true },
    ]);
    // same fret on two strings: two different fingers when one is free, barre with the index
    const twin = assignFingers(
      [
        { string: 2, fret: 10 },
        { string: 3, fret: 10 },
      ],
      7,
    );
    expect(new Set(twin.map((f) => f.finger)).size).toBe(2);
    expect(
      assignFingers(
        [
          { string: 1, fret: 5 },
          { string: 2, fret: 5 },
        ],
        5,
      ).every((f) => f.finger === 1 && f.barre),
    ).toBe(true);
    const m = realize(line([[60], [62], [64], [65]]), 0, 12, { maxSpan: 3, maxReach: 4 });
    for (const e of m.score.events) {
      expect(e.finger).toBeDefined();
      if (e.fret === 0) expect(e.finger).toBe(0);
      else expect(e.fret! - e.position! + 1).toBe(e.finger);
    }
  });
  it("re-voices closed seventh chords in drop 2 keeping the melody, and says so", () => {
    const closed = [[60, 63, 66, 68]]; // C–E♭–G♭–A♭ written closed
    const { sets, changes } = revoice(closed, { maxSpan: 3 }, 4, "auto", [0], 4, 8);
    expect(Math.max(...sets[0])).toBe(68);
    expect(changes[0]).toMatch(/drop [23]/);
    expect(voicings(sets[0], 0, 24, { maxSpan: 4 }).length).toBeGreaterThan(0);
  });
  it("generated harmonic support is always playable with a compact hand", () => {
    for (let n = 55; n <= 79; n++)
      for (const pcs of [
        [0, 4, 7],
        [9, 0, 4],
        [7, 11, 2, 5],
        [2, 5, 9, 0],
      ]) {
        const notes = chordSupport(n, pcs);
        expect(notes[0]).toBe(n);
        expect(voicings(notes, 0, 24, { maxSpan: 3 }).length).toBeGreaterThan(0);
      }
  });
  it("widen helper tries compact first", () => {
    const tried: number[] = [];
    const r = widen({ maxSpan: 3 }, 5, (p) => (tried.push(p.maxSpan!), p.maxSpan! >= 4 ? "ok" : null));
    expect(r).toEqual({ result: "ok", span: 4 });
    expect(tried).toEqual([3, 4]);
  });
});

describe("catalog sweep (AC-04, AC-06)", () => {
  it("every original example and variant fingers in the 12 keys with the default hand", () => {
    const failures: string[] = [];
    for (const l of originalLevels)
      for (const ex of l.examples)
        for (const k of Object.keys(ex.variants))
          for (const m of ["original", "thirds", "sixths", "chord"]) {
            const base = originalExample(l, ex, k);
            const e = m === "original" ? base : applyVariant(base, m, 0);
            for (const delta of [0, 1, 6, 11])
              for (const [min, max] of [
                [0, 4],
                [0, 24],
              ])
                try {
                  const r = realize(e, min, max, { maxSpan: 3, maxReach: 4 }, delta);
                  for (const ev of r.score.events) expect(ev.fret).toBeLessThanOrEqual(24);
                  const at = new Map<number, number[]>();
                  for (const ev of r.score.events)
                    at.set(ev.startTick, [...(at.get(ev.startTick) ?? []), ev.string!]);
                  for (const s of at.values()) expect(new Set(s).size).toBe(s.length);
                } catch (err) {
                  failures.push(`${l.id}/${k}/${m}/+${delta}/${min}-${max}: ${String(err).slice(0, 80)}`);
                }
          }
    expect(failures).toEqual([]);
  }, 120000);
  it("generated seventh-chord resources finger in every key, re-voiced when needed", () => {
    const failures: string[] = [];
    for (const plan of ["cadence", "jazz", "tonicMinor", "blues", "turn"])
      for (let delta = 0; delta < 12; delta++)
        try {
          const r = realize(
            progressionExample(plan, "sevenths", 0, 0),
            0,
            4,
            { maxSpan: 3, maxReach: 4 },
            delta,
          );
          for (const ev of r.score.events) expect(handSpan([{ string: 0, fret: ev.fret! }])).toBe(0);
        } catch (err) {
          failures.push(plan + "+" + delta + ": " + String(err).slice(0, 80));
        }
    expect(failures).toEqual([]);
  }, 120000);
});
