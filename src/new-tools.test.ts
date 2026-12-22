import { describe, expect, it } from "vitest";
import { finalePieces, unitAt, unitTitlesFor } from "./course";
import { dispositions } from "./chord-library";
import { answerOf, challenge, fretShift, intervalPlaces } from "./fret-count";
import {
  brightness,
  brightnessOf,
  chordScales,
  insideChords,
  overBass,
  parallelModes,
  scaleDegrees,
  scalePosition,
  voiceLeading,
  waysHome,
} from "./harmony-maps";
import { arpeggio, enclose, inPosition, positionScales, scaleTetrads } from "./position";
import { tuning } from "./session";
import { pc } from "./theory";

const drop2 = dispositions(4).find((d) => d.id === "drop2")!;

describe("seventh chords in one position", () => {
  it("names the seven chords of each scale", () => {
    expect(scaleTetrads(0, positionScales[0].notes).map((t) => t.name)).toEqual([
      "Cmaj7",
      "Dm7",
      "Em7",
      "Fmaj7",
      "G7",
      "Am7",
      "Bm7♭5",
    ]);
    expect(scaleTetrads(9, positionScales[2].notes).map((t) => t.name)).toEqual([
      "Am(maj7)",
      "Bm7♭5",
      "Cmaj7♯5",
      "Dm7",
      "E7",
      "Fmaj7",
      "G♯°7",
    ]);
    expect(scaleTetrads(0, positionScales[0].notes, true)[4].labels).toEqual(["1", "3", "♭7"]);
  });
  it("keeps the seven chords inside four or five frets on every set and key", () => {
    for (const scale of positionScales)
      for (const set of ["4–3–2–1", "5–4–3–2"])
        for (let key = 0; key < 12; key++) {
          const r = inPosition(scaleTetrads(key, scale.notes), set, drop2.drops, 3, 9);
          expect(r, scale.id + set + key).toHaveLength(7);
          const frets = r.flatMap((s) => [s.shape.min, s.shape.max]);
          expect(Math.max(...frets) - Math.min(...frets), scale.id + set + key).toBeLessThanOrEqual(7);
        }
  });
  it("spells the movement between neighbours", () => {
    const r = inPosition(scaleTetrads(0, positionScales[0].notes), "4–3–2–1", drop2.drops, 5, 9);
    for (const s of r.slice(1)) expect(s.held + s.moves.length).toBe(4);
  });
  it("plays the whole arpeggio of the position, low to high, one finger per fret", () => {
    const cmaj7 = scaleTetrads(0, positionScales[0].notes)[0];
    const notes = arpeggio(cmaj7, tuning, 7, 10);
    expect(notes.length).toBeGreaterThanOrEqual(8);
    expect(notes.every((n, i) => !i || n.midi > notes[i - 1].midi)).toBe(true);
    expect(notes.every((n) => [0, 4, 7, 11].includes(pc(n.midi)))).toBe(true);
    expect(notes.every((n) => n.finger >= 1 && n.finger <= 4)).toBe(true);
    const line = enclose(notes, [0, 2, 4, 5, 7, 9, 11], tuning, 7, 10);
    expect(line.length).toBeGreaterThan(notes.length * 2);
    for (let i = 2; i < line.length; i += 3) {
      expect(line[i - 1].midi).toBe(line[i].midi - 1);
      expect(line[i - 2].midi).toBeGreaterThan(line[i].midi);
    }
  });
});

describe("counting frets", () => {
  it("knows the rule and its exception", () => {
    expect(fretShift(4, 1, 2, tuning)).toBe(-1); // A to D: a major third, one fret less
    expect(fretShift(4, 3, 4, tuning)).toBe(0); // G to B: the same fret
    expect(fretShift(7, 0, 1, tuning)).toBe(2);
    const places = intervalPlaces(1, 3, 4, tuning);
    expect(places[0]).toMatchObject({ string: 1, fret: 7 });
    expect(places.find((p) => p.string === 2)).toMatchObject({ fret: 2 });
    for (const p of places) expect(tuning[p.string] + p.fret - (tuning[1] + 3)).toBe(4);
  });
  it("asks questions with an answer on the neck", () => {
    for (let seed = 0; seed < 200; seed++) {
      const c = challenge(seed, tuning, 3, 9, [3, 4, 7]);
      const a = answerOf(c, tuning);
      expect(tuning[a.string] + a.fret - tuning[c.string] - c.fret).toBe(c.semitones);
      expect(a.fret).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("harmony maps", () => {
  it("finds the bigger chord that an upper chord makes over the bass", () => {
    const named = insideChords.map((c) =>
      overBass(
        c.upper.intervals.map((n) => n + c.upper.offset),
        0,
      ).join(" "),
    );
    expect(named).toEqual([
      "3 5 7",
      "3 5 7 9",
      "5 7 9",
      "9 ♯11 13",
      "♭3 5 ♭7",
      "♭3 5 ♭7 9",
      "5 ♭7 9 11",
      "3 5 ♭7 9",
      "♭7 9 11",
      "13 ♭9 3",
      "♯11 ♭7 ♭9",
      "♭3 ♭5 ♭7 1",
    ]);
  });
  it("gives every chord a scale that holds its notes", () => {
    for (const c of chordScales)
      for (const s of c.scales)
        for (const n of c.intervals)
          expect(s.notes, c.suffix + " " + s.name).toContain(pc(n - (c.suffix.startsWith("/") ? 0 : 0)));
  });
  it("leads every way home by small steps", () => {
    for (const w of waysHome) {
      const lines = voiceLeading(
        w.intervals.map((n) => 60 + w.offset + n),
        [60, 64, 67, 71],
      );
      expect(Math.max(...lines.map((l) => Math.abs(l.semitones))), w.label).toBeLessThanOrEqual(2);
    }
  });
  it("orders the modes from bright to dark", () => {
    const values = brightness.map((m) => brightnessOf(m.notes));
    expect(values).toEqual([...values].sort((a, b) => b - a));
    expect(new Set(values).size).toBe(7);
  });
  it("marks the borrowed chords of each parallel mode", () => {
    const modes = parallelModes(0);
    expect(modes.find((m) => m.name === "Jónico")!.chords.some((c) => c.borrowed)).toBe(false);
    const aeolian = modes.find((m) => m.name === "Eólico")!.chords;
    expect(aeolian.map((c) => c.roman + c.suffix)).toEqual([
      "im7",
      "iim7♭5",
      "♭IIImaj7",
      "ivm7",
      "vm7",
      "♭VImaj7",
      "♭VII7",
    ]);
    expect(aeolian.filter((c) => c.borrowed)).toHaveLength(7);
    expect(modes[0].chords[3].name + modes[0].chords[3].suffix).toBe("F♯m7♭5");
    expect(modes[6].chords[4].name).toBe("G♭");
    expect(parallelModes(5)[5].chords[1].name).toBe("G♭");
    expect(
      modes
        .find((m) => m.name === "Mixolidio")!
        .chords.filter((c) => c.borrowed)
        .map((c) => c.roman),
    ).toEqual(["I", "iii", "v", "♭VII"]);
  });
});

describe("lessons from the maps", () => {
  it("closes the portraits with three pieces and the rest with one", () => {
    const titles = unitTitlesFor("solos");
    const portraits = titles.findIndex((t) => t.startsWith("Retratos"));
    expect(portraits).toBeGreaterThan(-1);
    expect(finalePieces("solos", portraits).map((p) => p.label)).toEqual([
      "Retrato 1",
      "Retrato 2",
      "Retrato 3",
    ]);
    for (const [chapter, title] of [
      ["sevenths", "Siete tétradas en una posición"],
      ["sevenths", "El arpegio entero en una posición"],
      ["navigation", "Contar trastes entre cuerdas"],
      ["modes", "Del modo más claro al más oscuro"],
      ["cadences", "Muchos caminos a casa"],
      ["harmony", "Acordes dentro de acordes"],
      ["harmony", "Qué escala sobre cada acorde"],
      ["interchange", "Siete modos, siete familias"],
      ["navigation", "Las tétradas de la escala en drop 3"],
      ["navigation", "Drop 2 en la menor armónica"],
      ["chromatic", "Dentro, fuera y regreso"],
      ["chromatic", "Side-stepping: medio tono y de vuelta"],
      ["chromatic", "El motivo que sale y vuelve"],
      ["colors", "Pentatónica superpuesta"],
      ["colors", "Simetría para salir y volver"],
      ["harmony", "El ii–V que se escapa medio tono"],
      ["pent", "La escala de blues mayor"],
      ["pent", "Blue notes sobre cada acorde del blues"],
      ["styles", "Blues menor"],
      ["styles", "Blues con cambio rápido"],
      ["styles", "Blues de jazz"],
      ["styles", "Blues de ocho compases"],
      ["cadences", "El círculo de quintas en grados"],
      ["interchange", "El lado oscuro del círculo"],
    ]) {
      const i = unitTitlesFor(chapter).indexOf(title);
      expect(i, title).toBeGreaterThan(-1);
      const finale = finalePieces(chapter, i);
      expect(finale, title).toHaveLength(1);
      expect(finale[0].example.title, title).not.toBe(unitAt(chapter, i)?.examples.at(-1)?.title);
    }
  });
});

describe("scale fingering", () => {
  it("names the degrees as they sound over the chord", () => {
    expect(scaleDegrees([0, 1, 3, 4, 6, 8, 10])).toEqual(["1", "♭2", "♯2", "3", "♯4", "♭6", "♭7"]);
    expect(scaleDegrees([0, 2, 4, 6, 7, 9, 11])).toEqual(["1", "2", "3", "♯4", "5", "6", "7"]);
    expect(scaleDegrees([0, 2, 4, 6, 8, 10])).toEqual(["1", "2", "3", "♯4", "♯5", "♭7"]);
  });
  it("keeps a position inside the hand and with every note of the scale", () => {
    for (let root = 0; root < 12; root++)
      for (const anchor of [0, 1] as const) {
        const p = scalePosition(root, [0, 2, 4, 5, 7, 9, 11], tuning, anchor);
        expect(p.max - p.min).toBeLessThanOrEqual(4);
        expect(new Set(p.positions.map((x) => x.midi % 12)).size).toBe(7);
      }
  });
});
