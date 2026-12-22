import { spellIn } from "./harmonic-map";
import { collections, pc } from "./theory";

const degreeNames = ["1", "♭9", "9", "♭3", "3", "11", "♯11", "5", "♭13", "13", "♭7", "7"];
/** Name of every note over a bass, as tensions are named above a chord. */
export const overBass = (notes: number[], bass: number) => {
  const over = notes.map((n) => pc(n - bass));
  // With a minor third and no fifth, the tritone is the flat fifth of a half-diminished chord.
  const flatFive = over.includes(3) && !over.includes(7);
  return over.map((n) => (n === 6 && flatFive ? "♭5" : degreeNames[n]));
};

// ─── Chords inside chords ─────────────────────────────────────────────────────────
/** An upper chord over a bass note sounds as a bigger chord. Offsets go from the bass. */
export type Inside = {
  upper: { offset: number; intervals: number[]; suffix: string };
  result: string;
  family: "Mayor" | "Menor" | "Dominante" | "Semidisminuido";
  about: string;
};
export const insideChords: Inside[] = [
  {
    upper: { offset: 4, intervals: [0, 3, 7], suffix: "m" },
    result: "maj7",
    family: "Mayor",
    about: "La tríada menor de la tercera ya trae la quinta y la séptima.",
  },
  {
    upper: { offset: 4, intervals: [0, 3, 7, 10], suffix: "m7" },
    result: "maj9",
    family: "Mayor",
    about: "Quita la fundamental de un maj9 y queda un m7. El bajo pone lo que falta.",
  },
  {
    upper: { offset: 7, intervals: [0, 4, 7], suffix: "" },
    result: "maj9 sin tercera",
    family: "Mayor",
    about: "La tríada de la quinta: 5, 7 y 9. Suena abierta, sin decir si es mayor o menor arriba.",
  },
  {
    upper: { offset: 2, intervals: [0, 4, 7], suffix: "" },
    result: "6/9♯11 (lidio)",
    family: "Mayor",
    about: "La tríada mayor un tono arriba: 9, ♯11 y 13. Es el color lidio en tres notas.",
  },
  {
    upper: { offset: 3, intervals: [0, 4, 7], suffix: "" },
    result: "m7",
    family: "Menor",
    about: "La tríada mayor de la tercera menor: ♭3, 5 y ♭7.",
  },
  {
    upper: { offset: 3, intervals: [0, 4, 7, 11], suffix: "maj7" },
    result: "m9",
    family: "Menor",
    about: "El maj7 de la tercera menor: ♭3, 5, ♭7 y 9. Un menor oscuro y suave.",
  },
  {
    upper: { offset: 7, intervals: [0, 3, 7, 10], suffix: "m7" },
    result: "m11",
    family: "Menor",
    about: "El m7 de la quinta: 5, ♭7, 9 y 11. Abierto, como un acorde por cuartas.",
  },
  {
    upper: { offset: 4, intervals: [0, 3, 6, 10], suffix: "m7♭5" },
    result: "9",
    family: "Dominante",
    about: "El semidisminuido de la tercera: 3, 5, ♭7 y 9. Es el dominante con novena sin fundamental.",
  },
  {
    upper: { offset: 10, intervals: [0, 4, 7], suffix: "" },
    result: "9sus4",
    family: "Dominante",
    about: "La tríada de la séptima menor: ♭7, 9 y 11. Dominante suspendido, sin tercera.",
  },
  {
    upper: { offset: 9, intervals: [0, 4, 7], suffix: "" },
    result: "13♭9",
    family: "Dominante",
    about: "La tríada mayor de la sexta: 13, ♭9 y 3. Con el bajo suena a dominante tenso que resuelve.",
  },
  {
    upper: { offset: 6, intervals: [0, 4, 7], suffix: "" },
    result: "7(♭9, ♯11)",
    family: "Dominante",
    about: "La tríada del tritono: ♯11, ♭7 y ♭9. Es el sustituto tritonal sonando encima del dominante.",
  },
  {
    upper: { offset: 3, intervals: [0, 3, 7, 9], suffix: "m6" },
    result: "m7♭5",
    family: "Semidisminuido",
    about: "El m6 de la tercera menor tiene las mismas cuatro notas. Dos nombres, un acorde.",
  },
];

// ─── Chord and scale ──────────────────────────────────────────────────────────────
const mode = (collection: number, from: number) => {
  const notes = collections[collection].notes;
  return notes.map((_, i) => pc(notes[(from + i) % 7] - notes[from])).sort((a, b) => a - b);
};
export type ChordScale = {
  suffix: string;
  intervals: number[];
  scales: { name: string; notes: number[]; from?: string }[];
  color: string;
};
/** One or two scales for each chord, with the place they come from. Offsets go from the chord's root. */
export const chordScales: ChordScale[] = [
  {
    suffix: "maj7",
    intervals: [0, 4, 7, 11],
    scales: [{ name: "Jónico", notes: mode(0, 0) }],
    color: "Casa. Evita apoyarte en la cuarta: choca con la tercera.",
  },
  {
    suffix: "maj7♯11",
    intervals: [0, 4, 7, 11, 18],
    scales: [{ name: "Lidio", notes: mode(0, 3), from: "IV de la mayor" }],
    color: "Luz sin peso. La ♯11 es la nota que lo dice todo.",
  },
  {
    suffix: "/3 (con la tercera en el bajo)",
    intervals: [4, 7, 12],
    scales: [{ name: "Lidio", notes: mode(0, 3) }],
    color: "Con la tercera abajo el acorde se aligera, y el lidio le queda natural.",
  },
  {
    suffix: "m9",
    intervals: [0, 3, 7, 10, 14],
    scales: [{ name: "Dórico", notes: mode(0, 1), from: "II de la mayor" }],
    color: "Menor con luz: la sexta mayor lo abre.",
  },
  {
    suffix: "m6/9",
    intervals: [0, 3, 7, 9, 14],
    scales: [
      { name: "Dórico", notes: mode(0, 1) },
      { name: "Menor melódica", notes: mode(2, 0), from: "I de la menor melódica" },
    ],
    color: "La sexta mayor está en el acorde: las dos escalas la tienen.",
  },
  {
    suffix: "m(maj7)",
    intervals: [0, 3, 7, 11],
    scales: [{ name: "Menor melódica", notes: mode(2, 0) }],
    color: "Suspenso de película. La séptima mayor sobre un menor.",
  },
  {
    suffix: "7",
    intervals: [0, 4, 7, 10],
    scales: [{ name: "Mixolidio", notes: mode(0, 4), from: "V de la mayor" }],
    color: "El dominante de siempre. Apunta a la tercera y la séptima.",
  },
  {
    suffix: "7♯11",
    intervals: [0, 4, 7, 10, 18],
    scales: [{ name: "Lidio dominante", notes: mode(2, 3), from: "IV de la menor melódica" }],
    color: "Dominante que no tiene prisa por resolver.",
  },
  {
    suffix: "sus♭9",
    intervals: [0, 5, 7, 10, 13],
    scales: [{ name: "Dórico ♭2", notes: mode(2, 1), from: "II de la menor melódica" }],
    color: "Suspendido y oscuro: la ♭9 sin tercera que la ancle.",
  },
  {
    suffix: "7♭9",
    intervals: [0, 4, 7, 10, 13],
    scales: [
      { name: "Disminuida semitono–tono", notes: [0, 1, 3, 4, 6, 7, 9, 10] },
      { name: "Frigio dominante", notes: mode(1, 4), from: "V de la menor armónica" },
    ],
    color: "La ♭9 empuja hacia un acorde menor o hacia un mayor con drama.",
  },
  {
    suffix: "7alt",
    intervals: [0, 4, 10, 13, 15, 20],
    scales: [{ name: "Alterada", notes: mode(2, 6), from: "menor melódica medio tono arriba" }],
    color: "Todas las tensiones alteradas: máxima tensión antes de llegar.",
  },
  {
    suffix: "7♯5",
    intervals: [0, 4, 8, 10],
    scales: [{ name: "Tonos enteros", notes: [0, 2, 4, 6, 8, 10] }],
    color: "Flota, no tiene semitonos. Seis notas a la misma distancia.",
  },
  {
    suffix: "m7♭5",
    intervals: [0, 3, 6, 10],
    scales: [
      { name: "Locrio", notes: mode(0, 6), from: "VII de la mayor" },
      { name: "Locrio ♮2", notes: mode(2, 5), from: "VI de la menor melódica" },
    ],
    color: "Antes de un dominante en menor. Con la 9 natural suena menos áspero.",
  },
  {
    suffix: "°7",
    intervals: [0, 3, 6, 9],
    scales: [{ name: "Disminuida tono–semitono", notes: [0, 2, 3, 5, 6, 8, 9, 11] }],
    color: "Simétrico: cada tres trastes es el mismo acorde.",
  },
];

// ─── Ways home ────────────────────────────────────────────────────────────────────
export type Way = {
  label: string;
  /** Offset of the root from the tonic, the chord's intervals and its name after the root. */
  offset: number;
  intervals: number[];
  suffix: string;
  about: string;
};
/** Chords that lead to the tonic major seventh, from the most usual to the most hidden. */
export const waysHome: Way[] = [
  {
    label: "V7",
    offset: 7,
    intervals: [0, 4, 7, 10],
    suffix: "7",
    about: "La tercera sube medio tono a la fundamental; la séptima baja a la tercera.",
  },
  {
    label: "♭II7",
    offset: 1,
    intervals: [0, 4, 7, 10],
    suffix: "7",
    about: "El sustituto tritonal: el mismo tritono que el V7, y el bajo baja medio tono.",
  },
  {
    label: "♭VII7",
    offset: 10,
    intervals: [0, 4, 7, 10],
    suffix: "7",
    about: "La puerta de atrás: llega desde abajo, con sabor a menor.",
  },
  {
    label: "iv6",
    offset: 5,
    intervals: [0, 3, 7, 9],
    suffix: "m6",
    about: "El cuarto menor: su ♭3 baja medio tono a la quinta de casa.",
  },
  {
    label: "IV7♯11",
    offset: 5,
    intervals: [0, 4, 7, 10, 18],
    suffix: "7♯11",
    about: "El cuarto grado con séptima menor: blues y lidio a la vez.",
  },
  {
    label: "vii°7",
    offset: 11,
    intervals: [0, 3, 6, 9],
    suffix: "°7",
    about: "Cuatro notas que caen medio tono: el dominante sin fundamental.",
  },
  {
    label: "IIsus♭9",
    offset: 2,
    intervals: [0, 5, 7, 10, 13],
    suffix: "sus♭9",
    about: "Un ii y un V a la vez, oscurecido por la ♭9.",
  },
];
export type Line = { from: number; to: number; semitones: number };
/** Where each note goes: to the nearest note of the tonic chord, the closer the better. */
export function voiceLeading(notes: number[], target: number[]): Line[] {
  return notes.map((from) => {
    const options = target.flatMap((t) => [t - 12, t, t + 12]).map((to) => ({ to, d: to - from }));
    const best = options.sort((a, b) => Math.abs(a.d) - Math.abs(b.d) || a.d - b.d)[0];
    return { from, to: best.to, semitones: best.d };
  });
}

// ─── The circle in degrees ────────────────────────────────────────────────────────
/** The twelve degrees by fifths, from home: brighter clockwise, darker counter-clockwise. */
export const circleDegrees = [
  { n: 0, name: "1" },
  { n: 7, name: "5" },
  { n: 2, name: "2" },
  { n: 9, name: "6" },
  { n: 4, name: "3" },
  { n: 11, name: "7" },
  { n: 6, name: "♯4" },
  { n: 1, name: "♭2" },
  { n: 8, name: "♭6" },
  { n: 3, name: "♭3" },
  { n: 10, name: "♭7" },
  { n: 5, name: "4" },
];
/** The modes from the brightest to the darkest: each one lowers one more degree. */
export const brightness = [
  { name: "Lidio", notes: mode(0, 3) },
  { name: "Jónico", notes: mode(0, 0) },
  { name: "Mixolidio", notes: mode(0, 4) },
  { name: "Dórico", notes: mode(0, 1) },
  { name: "Eólico", notes: mode(0, 5) },
  { name: "Frigio", notes: mode(0, 2) },
  { name: "Locrio", notes: mode(0, 6) },
];
/** How bright a mode is: the higher its degrees, the brighter. Lydian adds up to the most. */
export const brightnessOf = (notes: number[]) => notes.reduce((sum, n) => sum + pc(n), 0);

// ─── Parallel modes ───────────────────────────────────────────────────────────────
const tetradSuffix: Record<string, string> = {
  "4,7,11": "maj7",
  "3,7,10": "m7",
  "4,7,10": "7",
  "3,6,10": "m7♭5",
};
const romanOf = (n: number, minor: boolean, degree: number) => {
  const plain = ["I", "II", "III", "IV", "V", "VI", "VII"][degree];
  const natural = [0, 2, 4, 5, 7, 9, 11][degree];
  const accidental = n < natural ? "♭" : n > natural ? "♯" : "";
  return accidental + (minor ? plain.toLowerCase() : plain);
};
export type ModeChord = {
  roman: string;
  root: number;
  /** The root spelled by its degree: the ♯4 of lydian is F♯ in C, the ♭5 of locrian G♭. */
  name: string;
  intervals: number[];
  suffix: string;
  borrowed: boolean;
};
const letters = ["C", "D", "E", "F", "G", "A", "B"];
const letterPcs = [0, 2, 4, 5, 7, 9, 11];
export function spellDegree(tonic: number, degree: number, semitones: number) {
  const home = spellIn(tonic, tonic)[0];
  const letter = (letters.indexOf(home) + degree) % 7;
  const diff = pc(tonic + semitones - letterPcs[letter]);
  return letters[letter] + (diff === 0 ? "" : diff <= 2 ? "♯".repeat(diff) : "♭".repeat(12 - diff));
}
/** The seven chords of every mode on the same tonic, marked where they differ from the major key. */
export function parallelModes(tonic: number) {
  const major = brightness[1].notes;
  const chordsOf = (notes: number[]): ModeChord[] =>
    notes.map((n, i) => {
      const at = (k: number) => notes[(i + k) % 7] + (i + k >= 7 ? 12 : 0) - n;
      const intervals = [0, at(2), at(4), at(6)];
      const third = intervals[1] === 3;
      return {
        roman: romanOf(n, third, i),
        root: pc(tonic + n),
        name: spellDegree(tonic, i, n),
        intervals,
        suffix: tetradSuffix[intervals.slice(1).join(",")] ?? "",
        borrowed: false,
      };
    });
  const home = chordsOf(major);
  return brightness.map((m) => ({
    name: m.name,
    chords: chordsOf(m.notes).map((c, i) => ({
      ...c,
      borrowed: c.root !== home[i].root || c.suffix !== home[i].suffix,
    })),
  }));
}
export const chordLabel = (root: number, suffix: string, tonic: number) => spellIn(root, tonic) + suffix;

/**
 * Degree names of a scale from its semitones, as a guitarist reads them over the chord: the third
 * stays a third, and a note between two others takes the name that leaves both in place (♯2 when
 * ♭3 and 3 are both there, ♯4 in lydian, ♯5 without a fifth).
 */
export function scaleDegrees(notes: number[]) {
  const has = (n: number) => notes.includes(n);
  const base = ["1", "♭2", "2", "♭3", "3", "4", "♭5", "5", "♭6", "6", "♭7", "7"];
  return notes.map((n) => {
    if (n === 3 && has(4)) return "♯2";
    if (n === 6) return has(5) ? "♭5" : "♯4";
    if (n === 8 && !has(7)) return has(1) || has(3) ? "♭6" : "♯5";
    return base[n];
  });
}
/**
 * One position of a scale: the fundamental under the index on the sixth or the fifth string, and
 * every note of the scale within the frets a hand covers there. Strings are counted from the low E.
 */
export function scalePosition(root: number, notes: number[], tuning: number[], anchor: 0 | 1) {
  let fret = (((root - tuning[anchor]) % 12) + 12) % 12;
  if (fret === 0) fret = 12;
  const min = Math.max(0, fret - 1),
    max = fret + 3;
  const pcs = new Set(notes.map((n) => (((root + n) % 12) + 12) % 12));
  const positions = tuning.flatMap((open, string) =>
    Array.from({ length: max - min + 1 }, (_, i) => min + i)
      .filter((f) => pcs.has((open + f) % 12))
      .map((f) => ({ string, fret: f, midi: open + f })),
  );
  return { min, max, positions };
}
