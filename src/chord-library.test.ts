import { describe, expect, it } from "vitest";
import {
  cagedOf,
  chordShapes,
  connect,
  dispositions,
  scaleChords,
  shapesMaterial,
  sonorities,
  stringSet,
} from "./chord-library";
import { chordName } from "./harmonic-map";
import { conceptsIn, concepts } from "./concepts";
import { chapterOrder } from "./curriculum";
import { scaleOptions } from "./scale-foundations";
import { scaleOrigin } from "./scale-lore";
import { tuning } from "./session";

const named = (name: string) => scaleOptions.find((s) => s.name === name)!;
const sonority = (id: string) => sonorities.find((s) => s.id === id)!;
const pcs = (n: number[]) => [...new Set(n.map((x) => ((x % 12) + 12) % 12))].sort((a, b) => a - b);

describe("mother scales", () => {
  it("says where the special modes come from", () => {
    const of = (root: number, name: string) => scaleOrigin(root, named(name).id).sentence;
    expect(of(7, "Frigio dominante")).toBe("G frigio dominante es el V grado de C menor armónica.");
    expect(of(7, "Alterada")).toBe("G alterada es el VII grado de A♭ menor melódica.");
    expect(of(1, "Lidio dominante")).toBe("D♭ lidio dominante es el IV grado de A♭ menor melódica.");
    expect(of(2, "Dórico")).toBe("D dórico es el II grado de C mayor.");
  });
  it("writes a passing diminished chord as the raised degree", () => {
    const dim = (root: number, lowered?: boolean) =>
      chordName({ root, quality: "dim7", start: 0, end: 1, origin: "pedagogical", lowered }, 0);
    expect([1, 3, 6, 8].map((n) => dim(n))).toEqual(["C♯°7", "D♯°7", "F♯°7", "G♯°7"]);
    expect(dim(8, true)).toBe("A♭°7");
    expect(scaleOrigin(1, named("Ultralocrio").id).sentence).toBe(
      "C♯ ultralocrio es el VII grado de D menor armónica.",
    );
  });
  it("explains every mode, with a colour degree that it contains", () => {
    for (const s of scaleOptions) {
      const o = scaleOrigin(0, s.id);
      expect(o.use, s.name).toBeTruthy();
      expect(o.formula, s.name).toContain(o.color);
      expect(pcs(o.siblings.map((x) => x.root))).toEqual(pcs(s.notes));
    }
  });
});
describe("chord library", () => {
  const names = (root: number, scale: string, id: string) =>
    scaleChords(root, named(scale).notes, sonority(id)).map((c) => c.name);
  it("names the chords of a scale", () => {
    expect(names(0, "Jónico", "triad")).toEqual(["C", "Dm", "Em", "F", "G", "Am", "Bdim"]);
    expect(names(0, "Jónico", "seventh")).toEqual(["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7♭5"]);
    expect(names(0, "Menor armónica", "seventh")).toEqual([
      "Cm(maj7)",
      "Dm7♭5",
      "E♭maj7♯5",
      "Fm7",
      "G7",
      "A♭maj7",
      "B°7",
    ]);
    expect(names(0, "Jónico", "ninth")[4]).toBe("G9");
    expect(names(0, "Menor armónica", "ninth")[4]).toBe("G7(♭9)");
  });
  it("gives playable shapes with exactly the notes of the chord", () => {
    for (const s of sonorities)
      for (const scale of ["Jónico", "Menor armónica", "Menor melódica"])
        for (const chord of scaleChords(3, named(scale).notes, s)) {
          const options = dispositions(s.steps.length).map((d) => chordShapes(chord, d.drops));
          expect(options.flat().length, scale + chord.name).toBeGreaterThan(0);
          for (const shape of options.flat()) {
            expect(pcs(shape.positions.map((p) => p.midi))).toEqual(
              pcs(chord.intervals.map((n) => n + chord.root)),
            );
            expect(new Set(shape.strings).size).toBe(shape.strings.length);
            expect(shape.span).toBeLessThanOrEqual(4);
            for (const p of shape.positions) expect(tuning[6 - p.string] + p.fret).toBe(p.midi);
          }
        }
  });
  it("finds the three inversions of close triads on the four adjacent sets, and open ones", () => {
    const c = scaleChords(0, named("Jónico").notes, sonority("triad"))[0];
    for (const [d, sets] of [
      [[], ["6–5–4", "5–4–3", "4–3–2", "3–2–1"]],
      [[2], ["6–4–3", "4–2–1"]],
    ] as [number[], string[]][])
      for (const set of sets) {
        const shapes = chordShapes(c, d, 0, 17).filter((s) => stringSet(s) === set);
        expect(new Set(shapes.map((s) => s.bass)).size, set).toBe(3);
      }
  });
  it("recognises the CAGED shape behind a small triad", () => {
    const at = (...p: [number, number][]) => ({
      id: "",
      positions: p.map(([string, fret]) => ({ string, fret, midi: 0, label: "" })),
      strings: p.map(([s]) => s),
      bass: 0,
      min: Math.min(...p.map(([, f]) => f)),
      max: Math.max(...p.map(([, f]) => f)),
      span: 0,
    });
    expect(cagedOf(at([4, 10], [3, 9], [2, 8]), 0, [0, 4, 7])).toBe("E");
    expect(cagedOf(at([4, 5], [3, 5], [2, 5]), 0, [0, 4, 7])).toBe("A");
  });
  it("connects chords inside one region with little movement", () => {
    const chords = scaleChords(0, named("Jónico").notes, sonority("triad"));
    const route = connect(
      [0, 3, 4, 0].map((i) => chordShapes(chords[i], [], 5, 10).filter((s) => stringSet(s) === "4–3–2")),
    );
    expect(route).toHaveLength(4);
    route
      .slice(1)
      .forEach((s, i) =>
        s.positions.forEach((p, j) =>
          expect(Math.abs(p.midi - route[i].positions[j].midi)).toBeLessThanOrEqual(4),
        ),
      );
    const m = shapesMaterial(
      "x",
      0,
      route.map((shape, i) => ({ shape, chord: chords[[0, 3, 4, 0][i]] })),
    );
    expect(m.harmony).toHaveLength(4);
    for (const e of m.score.events) expect(tuning[e.string!] + e.fret!).toBe(e.pitch);
  });
});
describe("concepts", () => {
  it("are found in the text of a lesson and lead to a real chapter", () => {
    expect(conceptsIn("Un disminuido de paso une los bajos").map((c) => c.id)).toContain("passing-dim");
    for (const c of concepts) if (c.chapter) expect(chapterOrder, c.id).toContain(c.chapter);
  });
});
