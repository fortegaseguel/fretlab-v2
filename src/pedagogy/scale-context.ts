import { formulas, spellIn, type HarmonySpan } from "../harmonic-map";
import { scaleByName, scaleOrigin } from "../scale-lore";
import { pc, spell } from "../theory";

// The vertical dimension of a progression: what to play over each chord, ranked by how it fits.
// A resource is not «compatible» in the abstract. It is judged against the chord's own notes, the key of
// the piece, the local key of the passage, the notes that clash and whether it asks to resolve.
export type Fit = "diatónica" | "préstamo" | "tensión deliberada";
export const fitHints: Record<Fit, string> = {
  diatónica: "Todas sus notas son de la tonalidad. Suena dentro.",
  préstamo: "Trae notas de un modo vecino: color propio, sin necesidad de resolver.",
  "tensión deliberada": "Altera el acorde para tensarlo. Pide llegar al siguiente.",
};

type Candidate = { name: string; notes: number[]; why?: string; shortcut?: string; color?: string };
const symmetric: Record<string, Candidate> = {
  "Disminuida semitono–tono": {
    name: "Disminuida semitono–tono",
    notes: [0, 1, 3, 4, 6, 7, 9, 10],
    shortcut: "Semitono y tono alternados: se repite cada tres trastes.",
    color: "♭9 y ♯9 a la vez, con la 13 natural",
    why: "Sobre el 7♭9: todas las tensiones simétricas del dominante.",
  },
  "Tonos enteros": {
    name: "Tonos enteros",
    notes: [0, 2, 4, 6, 8, 10],
    shortcut: "Seis notas a un tono de distancia: no tiene semitonos.",
    color: "♯11 y ♭13 sin novena alterada",
    why: "Sobre el 7♯5: el dominante flota.",
  },
  "Pentatónica mayor": {
    name: "Pentatónica mayor",
    notes: [0, 2, 4, 7, 9],
    shortcut: "La escala mayor sin cuarta ni séptima.",
    color: "sin semitonos: nada choca",
    why: "Segura sobre acordes mayores y dominantes.",
  },
  "Pentatónica menor": {
    name: "Pentatónica menor",
    notes: [0, 3, 5, 7, 10],
    shortcut: "La menor natural sin segunda ni sexta.",
    color: "sin semitonos: nada choca",
    why: "Segura sobre acordes menores; sobre un dominante suena a blues.",
  },
};
/** Scales worth trying over each kind of chord, from the most usual to the most coloured. */
const candidatesFor: Partial<Record<HarmonySpan["quality"], string[]>> = {
  major: ["Jónico", "Lidio", "Pentatónica mayor", "Mixolidio"],
  maj7: ["Jónico", "Lidio", "Pentatónica mayor", "Lidio aumentado"],
  minor: ["Dórico", "Eólico", "Frigio", "Pentatónica menor", "Menor melódica"],
  m7: ["Dórico", "Eólico", "Frigio", "Pentatónica menor"],
  m6: ["Dórico", "Menor melódica"],
  mMaj7: ["Menor melódica", "Menor armónica"],
  "7": [
    "Mixolidio",
    "Pentatónica mayor",
    "Lidio dominante",
    "Mixolidio ♭6",
    "Frigio dominante",
    "Alterada",
    "Disminuida semitono–tono",
    "Tonos enteros",
  ],
  "7b9": ["Frigio dominante", "Disminuida semitono–tono", "Alterada"],
  "7alt": ["Alterada", "Disminuida semitono–tono", "Tonos enteros"],
  m7b5: ["Locrio", "Locrio ♮2"],
  dim: ["Ultralocrio", "Locrio"],
  dim7: ["Ultralocrio"],
  aug: ["Tonos enteros", "Lidio aumentado"],
};
const tensionNames: Record<number, string> = {
  1: "♭9",
  2: "9",
  3: "♯9",
  5: "11",
  6: "♯11",
  8: "♭13",
  9: "13",
};
const candidate = (name: string): Candidate => {
  if (symmetric[name]) return symmetric[name];
  const s = scaleByName(name)!;
  return { name, notes: s.notes };
};

export type Resource = {
  name: string;
  fit: Fit;
  /** Chord tones the scale lacks: if there is one, it does not fit the chord. */
  missing: string[];
  outsideKey: string[];
  outsideLocal: string[];
  tensions: string[];
  /** Notes a semitone above a chord tone that are not accepted tensions. */
  avoid: string[];
  resolves: boolean;
  /** How it is built and where it comes from. */
  shortcut: string;
  origin?: string;
  /** The note that gives the colour. */
  character?: string;
  use?: string;
  /** Notes that move by semitone to the next chord's third or seventh. */
  connects: string[];
  /** Tensions that change the chord if you voice them. */
  voicing: string[];
};

/**
 * Melodic resources over a chord, ranked: those whose notes are all in the key first, then the borrowed
 * colours, then the deliberate tensions. `local` is the key of the passage, when it is not the piece's.
 */
export function resourcesFor(
  chord: Pick<HarmonySpan, "root" | "quality">,
  key: { tonic: number; minor?: boolean },
  options: { local?: number; next?: Pick<HarmonySpan, "root" | "quality"> } = {},
): Resource[] {
  const keyNotes = (key.minor ? [0, 2, 3, 5, 7, 8, 10, 11] : [0, 2, 4, 5, 7, 9, 11]).map((n) =>
    pc(n + key.tonic),
  );
  const localNotes =
    options.local === undefined ? keyNotes : [0, 2, 4, 5, 7, 9, 11].map((n) => pc(n + options.local!));
  const tones = formulas[chord.quality].map((n) => pc(n));
  const dominant = tones.includes(4) && tones.includes(10);
  // Notes are named from the chord's root by their degree in the scale (F♯ in C lydian, C♯ over G7♯11).
  const rootName = spellIn(chord.root, key.tonic);
  const letterOf: Record<number, number> = {
    0: 1,
    1: 2,
    2: 2,
    3: 3,
    4: 3,
    5: 4,
    6: 4,
    7: 5,
    8: 6,
    9: 6,
    10: 7,
    11: 7,
  };
  const name = (n: number, scale?: number[]) => {
    const i = scale && scale.length === 7 ? scale.indexOf(n) : -1;
    const degree = i >= 0 ? i + 1 : letterOf[n];
    return spell(chord.root, n, String(degree), rootName);
  };
  const nextGuides = options.next
    ? formulas[options.next.quality]
        .filter((_, i) => i === 1 || i === 3)
        .map((n) => pc(options.next!.root + n))
    : [];
  const order: Record<Fit, number> = { diatónica: 0, préstamo: 1, "tensión deliberada": 2 };
  return (candidatesFor[chord.quality] ?? [])
    .map(candidate)
    .map((c): Resource => {
      const notes = c.notes.map(pc);
      // A scale must hold the root, the third and the seventh. The fifth may be altered (altered, whole
      // tone) and a pentatonic may leave out the seventh.
      const essential = tones.filter((t, i) => i !== 2 && !(notes.length === 5 && i === 3));
      const missing = essential.filter((t) => !notes.includes(t));
      const others = notes.filter((n) => !tones.includes(n));
      const avoid = others.filter(
        (n) => tones.some((t) => pc(n - t) === 1) && !(dominant && (n === 1 || n === 8)),
      );
      const tensions = others.filter((n) => !avoid.includes(n) && tensionNames[n]);
      const altered = tensions.filter((n) => dominant && [1, 3, 6, 8].includes(n));
      const outsideKey = notes.filter((n) => !keyNotes.includes(pc(chord.root + n)));
      const outsideLocal = notes.filter((n) => !localNotes.includes(pc(chord.root + n)));
      const fit: Fit =
        altered.length && outsideLocal.length
          ? "tensión deliberada"
          : outsideLocal.length
            ? "préstamo"
            : "diatónica";
      const lore = scaleByName(c.name) ? scaleOrigin(chord.root, scaleByName(c.name)!.id) : undefined;
      const connects = notes.flatMap((n) => {
        const pitch = pc(chord.root + n);
        const goal = nextGuides.find((g) => pc(g - pitch) === 1 || pc(pitch - g) === 1);
        return goal === undefined || goal === pitch ? [] : [name(n, notes) + "→" + spellIn(goal, key.tonic)];
      });
      return {
        name: c.name,
        fit,
        missing: missing.map((n) => name(n)),
        outsideKey: outsideKey.map((n) => name(n, notes)),
        outsideLocal: outsideLocal.map((n) => name(n, notes)),
        tensions: tensions.map((n) => tensionNames[n]),
        avoid: avoid.map((n) => name(n, notes)),
        resolves: fit === "tensión deliberada",
        shortcut: c.shortcut ?? lore?.shortcut ?? "",
        origin: lore?.sentence,
        character: c.color ?? lore?.color,
        use: c.why ?? lore?.use,
        connects: [...new Set(connects)].slice(0, 3),
        voicing: altered.map((n) => tensionNames[n]),
      };
    })
    .filter((r) => r.missing.length === 0)
    .sort((a, b) => order[a.fit] - order[b.fit]);
}
