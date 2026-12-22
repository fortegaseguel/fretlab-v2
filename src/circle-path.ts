import { chordName, formulas, type HarmonySpan } from "./harmonic-map";
import { circleDegrees } from "./harmony-maps";
import { pc } from "./theory";

// A progression drawn on the circle of fifths, measured from the key: each chord is a point,
// each change a step. Counter-clockwise is a fifth down, the pull toward home.

const numerals = ["I", "♭II", "II", "♭III", "III", "IV", "♯IV", "V", "♭VI", "VI", "♭VII", "VII"];
/** Position of a degree on the circle: 0 at the top, clockwise by fifths. */
export const circleIndex = (degree: number) => circleDegrees.findIndex((d) => d.n === pc(degree));
const minorish = (h: HarmonySpan) => formulas[h.quality].map(pc).includes(3);
/** Roman numeral of a chord in the key: lower case when its third is minor. */
export function numeral(h: HarmonySpan, tonic: number) {
  const n = numerals[pc(h.root - tonic)];
  if (!minorish(h)) return n;
  return n.replace(/[IV]+/, (r) => r.toLowerCase());
}
export type CircleStep = { from: number; to: number; steps: number; move: string };
/** How far one chord is from the next around the circle, and what that step does. */
export function circleMove(a: HarmonySpan, b: HarmonySpan, tonic: number): CircleStep {
  const from = circleIndex(a.root - tonic),
    to = circleIndex(b.root - tonic);
  const steps = ((to - from + 18) % 12) - 6;
  const move =
    steps === 0
      ? "Misma fundamental: cambia el color, no el sitio"
      : steps === -1
        ? "Una quinta abajo: un paso hacia la izquierda, hacia casa"
        : steps === 1
          ? "Una quinta arriba: un paso hacia la derecha, se aleja"
          : Math.abs(steps) === 6
            ? "Al lado opuesto del círculo: tritono, como el sustituto"
            : steps === 5
              ? "Medio tono abajo: el sustituto tritonal llega así"
              : steps === -5
                ? "Medio tono arriba: un roce cromático"
                : (steps < 0
                    ? "Salta " + -steps + " pasos hacia casa"
                    : "Salta " + steps + " pasos hacia fuera") +
                  (Math.abs(steps) === 3
                    ? " (una tercera menor)"
                    : Math.abs(steps) === 4
                      ? " (una tercera mayor)"
                      : "");
  return { from, to, steps, move };
}
/** The chords of a progression as points of the circle, one per distinct root. */
export function circlePoints(harmony: HarmonySpan[], tonic: number) {
  const seen = new Map<number, { index: number; label: string; chord: string }>();
  for (const h of harmony) {
    const index = circleIndex(h.root - tonic);
    if (!seen.has(index)) seen.set(index, { index, label: numeral(h, tonic), chord: chordName(h, tonic) });
  }
  return [...seen.values()];
}
/** Changes of root in order, without repeating the same step twice in a row. */
export function circleSteps(harmony: HarmonySpan[], tonic: number) {
  const out: (CircleStep & { at: number })[] = [];
  for (let i = 1; i < harmony.length; i++) {
    if (pc(harmony[i].root) === pc(harmony[i - 1].root)) continue;
    out.push({ ...circleMove(harmony[i - 1], harmony[i], tonic), at: i });
  }
  return out;
}
/** A progression is worth the circle when it has at least three roots. */
export const circleWorthy = (harmony: HarmonySpan[]) => new Set(harmony.map((h) => pc(h.root))).size >= 3;

type Quality = HarmonySpan["quality"];
/** Progressions that show the circle at work, as degrees and qualities from the key. */
const presets: { name: string; text: string; chords: [number, Quality][] }[] = [
  {
    name: "I–IV–V",
    text: "Los vecinos de casa: el IV a un paso a la izquierda, el V a un paso a la derecha.",
    chords: [
      [0, "major"],
      [5, "major"],
      [7, "major"],
      [0, "major"],
    ],
  },
  {
    name: "ii–V–I",
    text: "Dos pasos seguidos hacia la izquierda. Es el camino más corto a casa desde fuera.",
    chords: [
      [2, "m7"],
      [7, "7"],
      [0, "maj7"],
    ],
  },
  {
    name: "iii–vi–ii–V–I",
    text: "Cuatro pasos hacia la izquierda: cada acorde resuelve en el siguiente hasta llegar.",
    chords: [
      [4, "m7"],
      [9, "m7"],
      [2, "m7"],
      [7, "7"],
      [0, "maj7"],
    ],
  },
  {
    name: "Ciclo diatónico",
    text: "La vuelta entera con las notas de la escala. Del IV al vii salta el tritono para no salirse.",
    chords: [
      [0, "maj7"],
      [5, "maj7"],
      [11, "m7b5"],
      [4, "m7"],
      [9, "m7"],
      [2, "m7"],
      [7, "7"],
      [0, "maj7"],
    ],
  },
  {
    name: "Dominantes en cadena",
    text: "Los mismos pasos que iii–vi–ii–V–I, pero todos los acordes son dominantes: cada uno empuja más.",
    chords: [
      [4, "7"],
      [9, "7"],
      [2, "7"],
      [7, "7"],
      [0, "maj7"],
    ],
  },
  {
    name: "Sustituto tritonal",
    text: "El ♭II7 está justo enfrente del V7 y comparte su tritono. Llega a casa bajando medio tono.",
    chords: [
      [2, "m7"],
      [1, "7"],
      [0, "maj7"],
    ],
  },
  {
    name: "Préstamos oscuros",
    text: "♭VI y ♭VII viven a la izquierda, en el lado oscuro: vienen de la menor paralela.",
    chords: [
      [0, "major"],
      [8, "major"],
      [10, "major"],
      [0, "major"],
    ],
  },
];
export function circleProgressions(tonic: number) {
  return presets.map((p) => ({
    name: p.name,
    text: p.text,
    harmony: p.chords.map(([d, quality], i): HarmonySpan => ({
      root: pc(tonic + d),
      quality,
      start: i * 1920,
      end: (i + 1) * 1920,
      origin: "pedagogical",
    })),
  }));
}

/** The chord a free walk puts on each degree: the key's own, and the usual borrowed ones. */
const walkQuality: Record<number, Quality> = {
  0: "maj7",
  1: "7",
  2: "m7",
  3: "maj7",
  4: "m7",
  5: "maj7",
  6: "m7b5",
  7: "7",
  8: "maj7",
  9: "m7",
  10: "7",
  11: "m7b5",
};
/** Adds the chord of a degree to a walk. */
export function walkTo(harmony: HarmonySpan[], tonic: number, degree: number): HarmonySpan[] {
  const i = harmony.length;
  return [
    ...harmony,
    {
      root: pc(tonic + degree),
      quality: walkQuality[pc(degree)],
      start: i * 1920,
      end: (i + 1) * 1920,
      origin: "pedagogical",
    },
  ];
}
