import { scaleChords, sonorities, type LibraryChord } from "./chord-library";
import { formulas, type HarmonySpan } from "./harmonic-map";
import { scaleByName, scaleOrigin } from "./scale-lore";
import { pc } from "./theory";

// Modal interchange: chords taken from another mode of the same tonic. Everything that can be
// calculated (notes, what changes, scales) is calculated; here only the use of each chord is written.
export type Home = "major" | "minor";
export const homes: Record<Home, { scale: string; label: string }> = {
  major: { scale: "Jónico", label: "mayor" },
  minor: { scale: "Eólico", label: "menor" },
};
type Quality = HarmonySpan["quality"];
type Step = [offset: number, quality: Quality];
export type Loan = {
  id: string;
  home: Home;
  degree: string;
  offset: number;
  quality: Quality;
  /** Mode of the tonic that contains it. */
  from: string;
  /** Scales over the chord, measured from its root. The first one is the mode of origin. */
  scales: { name: string; why: string }[];
  use: string;
  /** Where it usually goes: chords from home, the loan and the arrival. */
  context: Step[];
  /** Study of the chapter that develops it. */
  unit: number;
};
const same = "Tiene las mismas notas que el modo de origen.";
export const loans: Loan[] = [
  {
    id: "iv",
    home: "major",
    degree: "iv",
    offset: 5,
    quality: "m6",
    from: "Eólico",
    scales: [
      { name: "Menor melódica", why: "Conserva la tercera y la segunda de casa. Es la más suave sobre m6." },
      { name: "Dórico", why: "Para el iv con séptima menor: cambia también la tercera de casa y oscurece." },
    ],
    use: "Entre el IV y el I, o en lugar del V. Su tercera baja un semitono hasta la quinta de la tónica.",
    context: [
      [0, "major"],
      [5, "major"],
      [5, "m6"],
      [0, "major"],
    ],
    unit: 1,
  },
  {
    id: "bVII",
    home: "major",
    degree: "♭VII",
    offset: 10,
    quality: "major",
    from: "Mixolidio",
    scales: [
      { name: "Lidio", why: same },
      { name: "Mixolidio", why: "Si el acorde lleva séptima menor o quieres un sonido más de blues." },
    ],
    use: "Vuelve a la tónica por tono, o pasa antes por el IV. Es el color del rock: no tiene sensible.",
    context: [
      [0, "major"],
      [10, "major"],
      [5, "major"],
      [0, "major"],
    ],
    unit: 2,
  },
  {
    id: "bVI",
    home: "major",
    degree: "♭VImaj7",
    offset: 8,
    quality: "maj7",
    from: "Eólico",
    scales: [{ name: "Lidio", why: same + " La ♯11 es la segunda de casa y se puede sostener." }],
    use: "Sustituye al I en una cadencia rota o sube por tonos: ♭VI, ♭VII, I. Comparte con casa la tónica y la quinta.",
    context: [
      [0, "maj7"],
      [8, "maj7"],
      [10, "major"],
      [0, "major"],
    ],
    unit: 3,
  },
  {
    id: "bIII",
    home: "major",
    degree: "♭IIImaj7",
    offset: 3,
    quality: "maj7",
    from: "Eólico",
    scales: [
      { name: "Jónico", why: same + " Trata la cuarta como nota de paso." },
      { name: "Lidio", why: "Equivale al dórico de casa. Cambia la cuarta por una ♯11 que puedes sostener." },
    ],
    use: "Da el color del blues con un acorde mayor. Suele ir al IV o bajar al ♭II.",
    context: [
      [0, "major"],
      [3, "maj7"],
      [5, "major"],
      [0, "major"],
    ],
    unit: 4,
  },
  {
    id: "iio",
    home: "major",
    degree: "iiø",
    offset: 2,
    quality: "m7b5",
    from: "Eólico",
    scales: [
      { name: "Locrio", why: same },
      { name: "Locrio ♮2", why: "Permite sostener la novena, que es la tercera mayor de casa." },
    ],
    use: "Prepara un V7♭9. La cadencia es menor y la llegada mayor, por eso sorprende.",
    context: [
      [2, "m7b5"],
      [7, "7b9"],
      [0, "maj7"],
      [0, "maj7"],
    ],
    unit: 5,
  },
  {
    id: "bVII7",
    home: "major",
    degree: "♭VII7",
    offset: 10,
    quality: "7",
    from: "Eólico",
    scales: [
      { name: "Mixolidio", why: same },
      { name: "Lidio dominante", why: "Su ♯11 es la tercera mayor de casa: anuncia la llegada." },
    ],
    use: "Resuelve en la tónica subiendo un tono, casi siempre después del iv7. Es la puerta de atrás.",
    context: [
      [5, "m7"],
      [10, "7"],
      [0, "maj7"],
      [0, "maj7"],
    ],
    unit: 6,
  },
  {
    id: "bII",
    home: "major",
    degree: "♭IImaj7",
    offset: 1,
    quality: "maj7",
    from: "Frigio",
    scales: [{ name: "Lidio", why: same + " La ♯11 es la quinta de casa." }],
    use: "Baja por semitono a la tónica en el sitio del V7, o prepara al V7 como acorde napolitano.",
    context: [
      [2, "m7"],
      [1, "maj7"],
      [0, "maj7"],
      [0, "maj7"],
    ],
    unit: 7,
  },
  {
    id: "II",
    home: "major",
    degree: "II",
    offset: 2,
    quality: "major",
    from: "Lidio",
    scales: [{ name: "Mixolidio", why: same }],
    use: "Va al IV y la ♯4 baja a la cuarta. Si va al V, funciona como dominante secundario y no como préstamo.",
    context: [
      [0, "major"],
      [2, "major"],
      [5, "major"],
      [0, "major"],
    ],
    unit: 8,
  },
  {
    id: "vm",
    home: "major",
    degree: "vm7",
    offset: 7,
    quality: "m7",
    from: "Mixolidio",
    scales: [{ name: "Dórico", why: same }],
    use: "Quita la sensible al quinto grado. Muchas veces abre un ii–V hacia el IV, o gira con el I en un vamp.",
    context: [
      [0, "maj7"],
      [7, "m7"],
      [5, "maj7"],
      [0, "maj7"],
    ],
    unit: 2,
  },
  {
    id: "IV7",
    home: "minor",
    degree: "IV7",
    offset: 5,
    quality: "7",
    from: "Dórico",
    scales: [
      { name: "Mixolidio", why: same },
      { name: "Lidio dominante", why: "Viene de la menor melódica de casa. Más jazz, con ♯11." },
    ],
    use: "Vamp i7–IV7 de funk, soul y latin. La sexta mayor baja después a la sexta menor o sube a la séptima.",
    context: [
      [0, "m7"],
      [5, "7"],
      [0, "m7"],
      [5, "7"],
    ],
    unit: 9,
  },
  {
    id: "V7",
    home: "minor",
    degree: "V7",
    offset: 7,
    quality: "7b9",
    from: "Menor armónica",
    scales: [
      { name: "Frigio dominante", why: same },
      { name: "Alterada", why: "Más tensión: añade ♯9 y ♭5 antes de resolver." },
    ],
    use: "Aporta la sensible. Es tan común que casi nunca se llama préstamo, pero nace igual.",
    context: [
      [0, "m7"],
      [5, "m7"],
      [7, "7b9"],
      [0, "minor"],
    ],
    unit: 9,
  },
  {
    id: "bIIm",
    home: "minor",
    degree: "♭IImaj7",
    offset: 1,
    quality: "maj7",
    from: "Frigio",
    scales: [{ name: "Lidio", why: same }],
    use: "Acorde napolitano: va al V7, o cae directo en la tónica menor.",
    context: [
      [0, "minor"],
      [1, "maj7"],
      [7, "7b9"],
      [0, "minor"],
    ],
    unit: 7,
  },
  {
    id: "iim",
    home: "minor",
    degree: "iim7",
    offset: 2,
    quality: "m7",
    from: "Dórico",
    scales: [
      { name: "Frigio", why: same },
      { name: "Dórico", why: "Añade una novena que se puede sostener." },
    ],
    use: "Suaviza la cadencia menor: quinta justa en lugar de ♭5. Sube por grados hacia el ♭III.",
    context: [
      [0, "m7"],
      [2, "m7"],
      [3, "maj7"],
      [0, "m7"],
    ],
    unit: 9,
  },
  {
    id: "I",
    home: "minor",
    degree: "I",
    offset: 0,
    quality: "major",
    from: "Jónico",
    scales: [{ name: "Jónico", why: same }],
    use: "Tercera de picardía: cierra en mayor una pieza en menor. Guárdala para el último acorde.",
    context: [
      [0, "minor"],
      [5, "m7"],
      [7, "7b9"],
      [0, "major"],
    ],
    unit: 9,
  },
];
const suffix: Record<Quality, string> = {
  major: "",
  minor: "m",
  dim: "dim",
  aug: "+",
  "7": "7",
  m7: "m7",
  maj7: "maj7",
  "7alt": "7alt",
  "7b9": "7♭9",
  mMaj7: "m(maj7)",
  m6: "m6",
  m7b5: "m7♭5",
  dim7: "°7",
};
/** Family of the tonic that a mode belongs to, with the notes that home does not have. */
export function parallel(tonic: number, home: Home, mode: string) {
  const own = scaleOrigin(tonic, scaleByName(homes[home].scale)!.id);
  const other = scaleOrigin(tonic, scaleByName(mode)!.id);
  // Two modes of one tonic are compared degree by degree.
  const changes = other.notes.flatMap((to, i) =>
    other.scale.notes[i] === own.scale.notes[i]
      ? []
      : [{ from: own.notes[i], to, degree: other.formula[i], pitch: pc(tonic + other.scale.notes[i]) }],
  );
  return { own, other, changes, chords: scaleChords(tonic, other.scale.notes, sonorities[1]) };
}
/** Everything the student needs about one borrowed chord, in the key on screen. */
export function explainLoan(loan: Loan, tonic: number) {
  const { own, other, changes } = parallel(tonic, loan.home, loan.from);
  const root = pc(tonic + loan.offset);
  const name = (offset: number, quality: Quality) => {
    const at = [other, own].map((o) => o.notes[o.scale.notes.indexOf(offset)]).find(Boolean)!;
    return at + suffix[quality];
  };
  const tones = formulas[loan.quality].map((n) => pc(n + root));
  const noteOf = (p: number) =>
    [other, own].map((o) => o.notes[o.scale.notes.indexOf(pc(p - tonic))]).find(Boolean)!;
  return {
    name: name(loan.offset, loan.quality),
    root,
    notes: tones.map(noteOf),
    pitches: tones,
    /** Only the changes that can be heard in the chord. */
    changed: changes.filter((c) => tones.includes(c.pitch)),
    origin: own.notes[0] + " " + other.scale.name.toLowerCase(),
    originId: other.scale.id,
    scales: loan.scales.map((s) => {
      const o = scaleOrigin(root, scaleByName(s.name)!.id);
      return {
        ...s,
        id: o.scale.id,
        label: o.notes[0] + " " + o.scale.name.toLowerCase(),
        notes: o.notes,
        pitches: o.scale.notes.map((n) => pc(n + root)),
      };
    }),
    context: loan.context.map(([offset, quality]) => ({
      name: name(offset, quality),
      root: pc(tonic + offset),
      quality,
      loan: offset === loan.offset && quality === loan.quality,
    })),
  };
}
/** Modes of the same tonic where chords can be taken from, in order of use. */
export const sources: Record<Home, string[]> = {
  major: ["Eólico", "Mixolidio", "Dórico", "Frigio", "Lidio", "Menor armónica"],
  minor: ["Dórico", "Menor armónica", "Menor melódica", "Frigio", "Jónico"],
};
/** Whether home has this very chord. */
export const isOwn = (c: LibraryChord, own: LibraryChord[]) =>
  own.some((o) => o.root === c.root && o.intervals.join() === c.intervals.join());
