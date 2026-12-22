import { chordShapes, connect, stringSet, type Shape } from "./chord-library";
import type { MusicalEvent } from "./components/model";
import { spellIn, type HarmonySpan } from "./harmonic-map";
import { newId } from "./ids";
import type { Material } from "./session";
import { pc } from "./theory";

/** Scales whose seventh chords are studied in one position, from the first degree. */
export const positionScales = [
  { id: "major", label: "Mayor", notes: [0, 2, 4, 5, 7, 9, 11] },
  { id: "minor", label: "Menor natural", notes: [0, 2, 3, 5, 7, 8, 10] },
  { id: "harmonic", label: "Menor armónica", notes: [0, 2, 3, 5, 7, 8, 11] },
  { id: "melodic", label: "Menor melódica", notes: [0, 2, 3, 5, 7, 9, 11] },
] as const;
export type PositionScale = (typeof positionScales)[number]["id"];

const suffixes: Record<string, string> = {
  "4,7,11": "maj7",
  "3,7,10": "m7",
  "4,7,10": "7",
  "3,6,10": "m7♭5",
  "3,6,9": "°7",
  "3,7,11": "m(maj7)",
  "4,8,11": "maj7♯5",
};
/** Degree written on each note of a chord, from its interval to the root. */
export function degreeLabel(interval: number, intervals: number[]) {
  const n = pc(interval);
  if (n === 9 && intervals.includes(6)) return "𝄫7";
  return ["1", "♭2", "2", "♭3", "3", "4", "♭5", "5", "♯5", "6", "♭7", "7"][n];
}
export type Tetrad = { degree: number; root: number; intervals: number[]; labels: string[]; name: string };
/** The seven chords of a scale stacked in thirds, as a tetrad or as its shell (1, 3, 7). */
export function scaleTetrads(tonic: number, scale: readonly number[], shell = false): Tetrad[] {
  return scale.map((n, i) => {
    const at = (k: number) => scale[(i + k) % 7] + (i + k >= 7 ? 12 : 0) - n;
    const full = [0, at(2), at(4), at(6)];
    const intervals = shell ? [0, full[1], full[3]] : full;
    const root = pc(tonic + n);
    return {
      degree: i,
      root,
      intervals,
      labels: intervals.map((x) => degreeLabel(x, full)),
      name: spellIn(root, tonic) + (suffixes[full.slice(1).join(",")] ?? "?"),
    };
  });
}

export type Station = {
  chord: Tetrad;
  shape: Shape;
  /** Notes that stay, and how far the others travel, from the chord before. */
  held: number;
  moves: { from: string; to: string; semitones: number }[];
};
/**
 * The seven chords of the scale in one place of the neck and on one string set, moving as little as
 * possible. When a chord does not fit between the chosen frets it takes the nearest shape outside them.
 */
export function inPosition(
  tetrads: Tetrad[],
  set: string,
  drops: number[],
  min: number,
  max: number,
  order: number[] = tetrads.map((_, i) => i),
): Station[] {
  const chords = order.map((i) => tetrads[i]);
  const options = chords.map((c) => {
    const all = chordShapes(c, drops, 0, 17, 5).filter((s) => stringSet(s) === set);
    const near = all.filter((s) => s.min >= min && s.max <= max);
    return near.length ? near : all;
  });
  const shapes = connect(options);
  return shapes.map((shape, i) => {
    const before = shapes[i - 1];
    const moves = before
      ? shape.positions.flatMap((p, j) => {
          const q = before.positions[j];
          return q && !before.positions.some((x) => x.midi === p.midi)
            ? [
                {
                  from:
                    chords[i - 1].labels[chords[i - 1].intervals.indexOf(pc(q.midi - chords[i - 1].root))] ??
                    "",
                  to: p.label,
                  semitones: p.midi - q.midi,
                },
              ]
            : [];
        })
      : [];
    return {
      chord: chords[i],
      shape,
      held: before
        ? shape.positions.filter((p) => before.positions.some((q) => q.midi === p.midi)).length
        : 0,
      moves,
    };
  });
}

export type Note = { string: number; fret: number; midi: number; label: string; finger: number };
/**
 * Every note of a chord between two frets, from the lowest to the highest, with the finger of the
 * position: the index on the first fret, one finger per fret, and the little finger stretching.
 */
export function arpeggio(
  tetrad: Pick<Tetrad, "root" | "intervals" | "labels">,
  tuning: number[],
  min: number,
  max: number,
): Note[] {
  const notes: Note[] = [];
  tuning.forEach((open, string) => {
    for (let fret = min; fret <= max; fret++) {
      const i = tetrad.intervals.findIndex((x) => pc(open + fret - tetrad.root) === pc(x));
      if (i >= 0)
        notes.push({
          string,
          fret,
          midi: open + fret,
          label: tetrad.labels[i],
          finger: fret === 0 ? 0 : Math.min(4, Math.max(1, fret - Math.max(1, min) + 1)),
        });
    }
  });
  // The same pitch on two strings: keep the one that leaves the hand where it is.
  const unique = new Map<number, Note>();
  for (const n of notes.sort((a, b) => a.midi - b.midi || b.string - a.string))
    if (!unique.has(n.midi)) unique.set(n.midi, n);
  return [...unique.values()];
}
/**
 * Enclosures: before each chord tone, the scale note above and the note a semitone below. It is the
 * sound of bebop, and it makes the arpeggio a line.
 */
export function enclose(notes: Note[], scale: number[], tuning: number[], min: number, max: number) {
  const place = (midi: number, near: Note): Note | undefined => {
    const options = tuning
      .map((open, string) => ({ string, fret: midi - open }))
      .filter((p) => p.fret >= Math.max(0, min - 1) && p.fret <= max + 1)
      .sort((a, b) => Math.abs(a.string - near.string) - Math.abs(b.string - near.string));
    const best = options[0];
    return (
      best && { ...best, midi, label: "", finger: Math.min(4, Math.max(1, best.fret - Math.max(1, min) + 1)) }
    );
  };
  return notes.flatMap((n) => {
    let above = n.midi + 1;
    while (!scale.includes(pc(above))) above++;
    const a = place(above, n),
      b = place(n.midi - 1, n);
    return a && b ? [a, b, n] : [n];
  });
}

const qualityOf: Record<string, HarmonySpan["quality"]> = {
  "4,7,11": "maj7",
  "3,7,10": "m7",
  "4,7,10": "7",
  "3,6,10": "m7b5",
  "3,6,9": "dim7",
  "3,7,11": "mMaj7",
  "4,8,11": "maj7",
};
export const tetradQuality = (t: Pick<Tetrad, "intervals">) =>
  qualityOf[t.intervals.slice(1).join(",")] ?? (t.intervals[1] === 3 ? "minor" : "major");
/** A line of notes, one per eighth, over its chords: something to play with the band. */
export function lineMaterial(
  title: string,
  tonic: number,
  bars: { chord: Pick<Tetrad, "root" | "intervals">; notes: Note[] }[],
  tuning: number[],
): Material {
  const bar = 1920;
  let at = 0;
  const events: MusicalEvent[] = [];
  const harmony: HarmonySpan[] = [];
  for (const { chord, notes } of bars) {
    const length = Math.max(1, Math.ceil((notes.length * 240) / bar)) * bar;
    notes.forEach((n, i) =>
      events.push({
        id: "p" + events.length,
        track: "lead",
        startTick: at + i * 240,
        durationTicks: i === notes.length - 1 ? length - i * 240 : 240,
        pitch: n.midi,
        string: n.string,
        fret: n.fret,
        finger: n.finger,
        velocity: 86,
      }),
    );
    harmony.push({
      start: at,
      end: at + length,
      root: chord.root,
      quality: tetradQuality(chord),
      origin: "pedagogical",
    });
    at += length;
  }
  const frets = events.map((e) => e.fret!);
  return {
    id: newId(),
    title,
    source: "playground",
    score: { events, durationTicks: at, tempo: [{ tick: 0, bpm: 80 }], beatsPerBar: 4 },
    harmony,
    tuning: [...tuning],
    root: tonic,
    min: Math.max(0, Math.min(...frets) - 1),
    max: Math.min(24, Math.max(...frets) + 1),
  };
}
