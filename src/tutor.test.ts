import { describe, expect, it } from "vitest";
import { applyVariant, exampleIsMinor, type Example } from "./guided-material";
import {
  describeMaterial,
  explainChange,
  chordSpellings,
  pitchDiff,
  suggestFor,
  type TutorSnapshot,
} from "./tutor";

const line = (root: number, quality: "minor" | "major", notes: number[]): Example => ({
  title: "t",
  intention: "",
  attacks: notes.map((n, i) => ({ notes: [n], beat: i, duration: 1 })),
  chords: [{ start: 0, end: notes.length * 480, root, quality, origin: "pedagogical" }],
  meter: 4,
  root,
  beats: notes.length,
});
const pcs = (e: Example) =>
  [...new Set(e.attacks.flatMap((a) => a.notes.map((n) => n % 12)))].sort((a, b) => a - b);

describe("diatonic variants follow the key of the example", () => {
  it("adds thirds from A natural minor, not A major", () => {
    const am = line(9, "minor", [69, 71, 72, 74, 76]);
    expect(exampleIsMinor(am)).toBe(true);
    const thirds = applyVariant(am, "thirds");
    expect(thirds.attacks.map((a) => a.notes[1] % 12)).toEqual([5, 7, 9, 11, 0]); // F G A B C
    for (const p of pcs(applyVariant(am, "sixths"))) expect([0, 2, 4, 5, 7, 9, 11]).toContain(p);
  });
  it("keeps major keys unchanged", () => {
    const c = line(0, "major", [64, 65, 67]);
    expect(applyVariant(c, "thirds").attacks.map((a) => a.notes[1] % 12)).toEqual([0, 2, 4]); // C D E
  });
  it("supports a leading tone outside the natural minor with a chord tone", () => {
    const e7: Example = {
      ...line(9, "minor", [68]),
      chords: [
        { start: 0, end: 480, root: 4, quality: "7", origin: "pedagogical" },
        { start: 480, end: 960, root: 9, quality: "minor", origin: "pedagogical" },
      ],
    };
    const [g] = applyVariant(e7, "thirds").attacks;
    expect(g.notes).toEqual([68, 64]); // G♯ over E7 supported by E
  });
});

const snap: TutorSnapshot = {
  phase: 0,
  mode: "original",
  delta: 0,
  plan: "original",
  resource: "thirds",
  seed: 0,
  example: 0,
  version: "A",
  skip: false,
  strings: 6,
  region: "0-12",
  edits: 0,
  texture: "original",
  voices: "",
  reach: 4,
};

describe("tutor", () => {
  it("describes the material from its own data", () => {
    const lines = describeMaterial(line(9, "minor", [69, 71]), 0, { bars: 4, frets: [5, 7] });
    expect(lines[0]).toContain("4 compases en A");
    expect(lines.join(" ")).toContain("Am");
    expect(lines.join(" ")).toContain("una sola posición");
  });
  it("explains changes musically and reports changed notes", () => {
    expect(explainChange(snap, { ...snap, mode: "sixths" }, { root: 0 })).toContain("tercera invertida");
    expect(explainChange(snap, { ...snap, delta: 2 }, { root: 0 })).toContain("Transportaste a D");
    expect(explainChange(snap, snap, { root: 0 })).toBeNull();
    expect(pitchDiff([60, 64, 67], [60, 63, 67])).toBe("Notas nuevas: E♭ (♭3). Ya no suenan: E (3).");
    expect(pitchDiff([69], [69, 75, 68], 9)).toBe("Notas nuevas: E♭ (♭5), G♯ (7).");
    expect(pitchDiff([60], [72])).toBeNull();
    const names = chordSpellings(
      [{ id: "a", track: "lead", pitch: 58, startTick: 0, durationTicks: 480, velocity: 90 }],
      [{ root: 6, quality: "7", start: 0, end: 1920, origin: "written" }],
      9,
    );
    expect(pitchDiff([57], [57, 58], 9, names)).toBe("Notas nuevas: A♯ (3 de F♯7).");
  });
  it("suggests applicable explorations and drops the ones already tried", () => {
    const base = {
      chapter: "thirds",
      phase: 0,
      mode: "original",
      plan: "original",
      resource: "thirds",
      delta: 0,
      root: 0,
      skip: false,
      examples: 1,
      example: 0,
      variantsAvailable: true,
      separable: true,
      firstCadence: { id: "cadence", label: "I–IV–V7–I" },
      tried: [] as string[],
    };
    const first = suggestFor(base);
    expect(first).toHaveLength(3);
    expect(first[0].id).toBe("phase:1");
    const later = suggestFor({ ...base, phase: 2, tried: ["variation:thirds"] });
    expect(later.map((s) => s.id)).not.toContain("variation:thirds");
    const intro = suggestFor({ ...base, introStep: 0 });
    expect(intro.map((s) => s.action.type)).toEqual(["listen", "transpose", "playground"]);
  });
  it("spells chord roots from the key", () => {
    const e = {
      ...line(5, "major", [65, 67, 69]),
      chords: [{ root: 10, quality: "major", start: 0, end: 1920 }],
    };
    expect(describeMaterial(e as never, 0).join(" ")).toContain("Acordes: B♭.");
  });
});
