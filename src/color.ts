// Chromatic resources that can be added to any exercise. They never move an arrival: they borrow the
// time of the note before it.
import type { Attack, Example } from "./guided-material";
import { exampleIsMinor } from "./guided-material";
import { formulas, type HarmonySpan } from "./harmonic-map";
export const colorResources = [
  ["none", "Sin añadidos", "", ""],
  [
    "passing",
    "Notas de paso",
    "Rellena con un semitono los pasos de tono que llegan a una nota del acorde.",
    "chromatic",
  ],
  [
    "approach",
    "Aproximación",
    "Antes de cada llegada suena la nota que está un semitono por debajo.",
    "approach",
  ],
  ["double", "Doble cromatismo", "Dos semitonos seguidos suben hasta cada llegada.", "approach"],
  ["enclosure", "Enclosure", "Una nota por arriba y otra por abajo rodean cada llegada.", "enclosure"],
  [
    "dim",
    "Disminuido de paso",
    "Un °7 un semitono por debajo prepara cada cambio de acorde. La melodía se ajusta a él.",
    "passing-dim",
  ],
] as const;
export type ColorResource = (typeof colorResources)[number][0];

const pc = (n: number) => ((n % 12) + 12) % 12;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const top = (a: Attack) => Math.max(...a.notes);
const tonesOf = (h?: HarmonySpan) => (h ? formulas[h.quality].map((n) => pc(n + h.root)) : []);

function ornament(e: Example, kind: ColorResource) {
  const chordAt = (beat: number) => e.chords.find((h) => h.start <= beat * 480 + 1 && h.end > beat * 480 + 1);
  const major = exampleIsMinor(e) ? e.root + 3 : e.root;
  const scale = [0, 2, 4, 5, 7, 9, 11].map((n) => pc(n + major));
  const attacks = [...e.attacks].sort((a, b) => a.beat - b.beat).map((a) => ({ ...a }));
  const out: Attack[] = [];
  let added = 0;
  attacks.forEach((target, i) => {
    const before = out.at(-1);
    const note = top(target);
    const chord = chordAt(target.beat);
    const stable = tonesOf(chord).includes(pc(note));
    const strong =
      near(target.beat % 2, 0) ||
      (near(target.beat % 1, 0) && !!chord && near(chord.start / 480, target.beat));
    const joined = before && near(before.beat + before.duration, target.beat);
    const insert = (notes: number[], share: number) => {
      // Time available before the arrival: a rest, or part of the previous note.
      const gap = before ? target.beat - before.beat - before.duration : target.beat;
      const room = joined ? before.duration * share : gap;
      const each = Math.min(0.5, room / notes.length);
      if (!notes.length || each < 0.25 - 1e-6 || !near((each * 4) % 1, 0)) return;
      if (joined) before.duration -= each * notes.length;
      notes.forEach((n, j) =>
        out.push({ notes: [n], beat: target.beat - each * (notes.length - j), duration: each }),
      );
      added += notes.length;
    };
    if (i > 0 && stable && before) {
      const last = top(before);
      if (kind === "passing") {
        if (joined && Math.abs(note - last) === 2) insert([(note + last) / 2], 0.5);
      } else if (strong && Math.abs(note - last) !== 1) {
        const above = scale.includes(pc(note + 1)) ? note + 1 : note + 2;
        if (kind === "approach") insert([note - 1], 0.5);
        if (kind === "double") insert([note - 2, note - 1], 0.5);
        if (kind === "enclosure") insert([above, note - 1], 0.5);
      }
    }
    out.push(target);
  });
  return { example: { ...e, attacks: out }, added };
}

/** °7 a semitone below the next root: the V7♭9 of that chord without its root. */
function passingDiminished(e: Example) {
  const chords: HarmonySpan[] = [];
  const inserted: HarmonySpan[] = [];
  e.chords.forEach((h, i) => {
    const next = e.chords[i + 1];
    const length = h.end - h.start;
    const size = length >= 1920 ? 960 : length >= 960 ? 480 : 0;
    const unstable = ["dim", "dim7", "m7b5", "aug"];
    if (
      !next ||
      !size ||
      pc(next.root) === pc(h.root) ||
      pc(next.root - 1) === pc(h.root) ||
      unstable.includes(next.quality) ||
      ["dim", "dim7"].includes(h.quality)
    )
      return void chords.push(h);
    const dim: HarmonySpan = {
      root: pc(next.root - 1),
      quality: "dim7",
      start: h.end - size,
      end: h.end,
      origin: "pedagogical",
    };
    chords.push({ ...h, end: h.end - size }, dim);
    inserted.push(dim);
  });
  const attacks = e.attacks.flatMap((a): Attack[] => {
    const end = a.beat + a.duration;
    const dim = inserted.find((h) => h.start / 480 < end - 1e-6 && h.end / 480 > a.beat + 1e-6);
    if (!dim) return [a];
    const tones = tonesOf(dim);
    if (a.notes.every((n) => tones.includes(pc(n)))) return [a];
    const adapted = [...new Set(a.notes.map((n) => [n, n - 1, n + 1].find((x) => tones.includes(pc(x)))!))];
    const from = dim.start / 480;
    if (a.beat >= from - 1e-6) return [{ ...a, notes: adapted, technique: undefined }];
    // A note held over the change moves its voices when the new chord arrives.
    return [
      { ...a, duration: from - a.beat },
      { notes: adapted, beat: from, duration: end - from },
    ];
  });
  return { example: { ...e, chords, attacks }, added: inserted.length };
}

export function addColor(e: Example, kind: ColorResource): { example: Example; added: number } {
  if (kind === "none") return { example: e, added: 0 };
  return kind === "dim" ? passingDiminished(e) : ornament(e, kind);
}
