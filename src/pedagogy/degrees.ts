import { chordName, formulas, spellIn, type HarmonySpan } from "../harmonic-map";
import { roleNames, type Role } from "../chord-functions";
import { pc } from "../theory";

// Relations between the degrees of a major key. It keeps apart what is usually mixed up:
//   the degree of a note (its place in the scale) and the root of a chord built on it;
//   the quality of the chord (maj7, m7, 7, m7♭5);
//   the interval between two roots (a perfect or a diminished fifth, a third);
//   the function (tonic, subdominant, dominant) and whether a chord is a real dominant (major third and
//   minor seventh, a fifth above its goal) or only a potential one (a fifth above, without leading tone).

const steps = [0, 2, 4, 5, 7, 9, 11];
const qualities: HarmonySpan["quality"][] = ["maj7", "m7", "m7", "maj7", "7", "m7", "m7b5"];
export const numerals = ["I", "ii", "iii", "IV", "V", "vi", "viiø"];
export const plainNumerals = ["I", "II", "III", "IV", "V", "VI", "VII"];
const modes = ["Jónico", "Dórico", "Frigio", "Lidio", "Mixolidio", "Eólico", "Locrio"];
const families: Role[] = ["tonic", "subdominant", "tonic", "subdominant", "dominant", "tonic", "dominant"];
/** The diatonic chain of fifths, from the left: IV–I–V–II–VI–III–VII (degree indices from 0). */
export const fifthChain = [3, 0, 4, 1, 5, 2, 6];

const span = (root: number, quality: HarmonySpan["quality"]): HarmonySpan => ({
  root,
  quality,
  start: 0,
  end: 480,
  origin: "pedagogical",
});

export type Degree = {
  /** 0 to 6. */
  index: number;
  numeral: string;
  root: number;
  quality: HarmonySpan["quality"];
  chord: string;
  /** Notes of the chord, as pitch classes. */
  notes: number[];
  family: Role;
  familyName: string;
  mode: string;
};

export function degreesOf(tonic: number): Degree[] {
  return steps.map((s, i) => {
    const root = pc(tonic + s);
    const quality = qualities[i];
    return {
      index: i,
      numeral: numerals[i],
      root,
      quality,
      chord: chordName(span(root, quality), tonic),
      notes: formulas[quality].map((n) => pc(root + n)),
      family: families[i],
      familyName: roleNames[families[i]],
      mode: modes[i],
    };
  });
}

export type Link = { from: number; to: number; semitones: number; kind: "justa" | "disminuida" };
/** The fifth from one degree to another a fifth below in the scale: perfect, or diminished from VII to IV… */
export function fifthBelow(from: number, tonic = 0): Link {
  const to = (from + 3) % 7;
  const a = pc(tonic + steps[from]),
    b = pc(tonic + steps[to]);
  const semitones = pc(a - b);
  return { from, to, semitones, kind: semitones === 7 ? "justa" : "disminuida" };
}
/** Every link of the diatonic cycle by descending fifths: I–IV–VII–III–VI–II–V–I. */
export const descendingCycle = () => [0, 3, 6, 2, 5, 1, 4].map((d) => fifthBelow(d));

/** The way home by descending fifths: VI → II → V → I. The I is home; from IV the way crosses the tritone. */
export function pathToTonic(degree: number): number[] {
  const path = [degree];
  while (path.at(-1) !== 0 && path.length < 8) path.push((path.at(-1)! + 3) % 7);
  return path;
}
/** From the IV, home is also one fifth up: the plagal way, IV–I. */
export const plagal = (degree: number) => degree === 3;

/** Degrees a third above and below: they share two notes, which is why they can replace each other. */
export function thirdRelatives(degree: number, tonic = 0) {
  const all = degreesOf(tonic);
  return [(degree + 2) % 7, (degree + 5) % 7].map((d) => ({
    degree: all[d],
    shared: all[d].notes.filter((n) => all[degree].notes.includes(n)),
  }));
}

/** Whether a chord is a dominant that resolves: major third and minor seventh, a fifth above its goal. */
export function dominantKind(chord: Pick<Degree, "root" | "notes">, goal: number) {
  const fifthAbove = pc(chord.root - goal) === 7;
  const tritone = chord.notes.includes(pc(chord.root + 4)) && chord.notes.includes(pc(chord.root + 10));
  if (fifthAbove && tritone) return "real" as const;
  if (fifthAbove) return "potencial" as const;
  return "no" as const;
}

/** The secondary dominant of a degree: V7 of that chord, with the notes it brings from outside the key. */
export function secondaryDominant(degree: number, tonic = 0) {
  const all = degreesOf(tonic);
  const target = all[degree];
  if (degree === 0 || target.quality === "m7b5") return undefined;
  const root = pc(target.root + 7);
  const notes = formulas["7"].map((n) => pc(root + n));
  const scale = steps.map((s) => pc(tonic + s));
  return {
    name: chordName(span(root, "7"), tonic),
    numeral: "V7/" + target.numeral,
    root,
    notes,
    outside: notes.filter((n) => !scale.includes(n)).map((n) => spellIn(n, pc(target.root))),
    target,
    // The degree whose chord it replaces when it keeps the same root, as VI7 for vi.
    replaces: all.find((d) => d.root === root),
  };
}

/** Frets of a pitch class on the sixth and fifth strings, for finding roots on the neck. */
export const rootFrets = (pitch: number) => ({ sixth: pc(pitch - 4), fifth: pc(pitch - 9) });

/** A degree's chord a fifth away from the next one, with what that link means and what it does not. */
export function explainLink(from: Degree, to: Degree) {
  const down = pc(from.root - to.root);
  const kind = dominantKind(from, to.root);
  const interval =
    down === 7
      ? "una quinta justa abajo"
      : down === 6
        ? "una quinta disminuida abajo"
        : down === 5
          ? "una quinta justa arriba"
          : down === 3 || down === 4
            ? "una tercera abajo"
            : down === 8 || down === 9
              ? "una tercera arriba"
              : down === 1
                ? "medio tono abajo"
                : down === 11
                  ? "medio tono arriba"
                  : "un tono";
  const role =
    kind === "real"
      ? "Es un dominante real: tiene la sensible y la séptima, y resuelve."
      : kind === "potencial"
        ? "Está una quinta por encima, pero no tiene sensible: es un dominante en potencia. Con tercera mayor y séptima menor lo sería."
        : "";
  return { interval, kind, role };
}
