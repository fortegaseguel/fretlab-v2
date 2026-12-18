import { scaleOptions } from "./scale-foundations";
import { collections, degreeNames, pc, spell } from "./theory";

// What a scale is, where it comes from and when to use it. Degrees are measured from its own tonic.
export type Lore = {
  /** Shortest way to reach it from a scale the student already knows. */
  shortcut: string;
  /** Degree that gives the colour. */
  color: string;
  chord: string;
  use: string;
};
const lore: Record<string, Lore> = {
  Jónico: {
    shortcut: "Es la escala mayor.",
    color: "7",
    chord: "maj7",
    use: "Acorde de tónica en mayor. La cuarta roza con la tercera: pásala, no te quedes en ella.",
  },
  Dórico: {
    shortcut: "Menor natural con la sexta mayor.",
    color: "6",
    chord: "m7, m6",
    use: "Acordes m7 que no son tónica, sobre todo el ii7. También vamps de funk y soul en un solo acorde.",
  },
  Frigio: {
    shortcut: "Menor natural con la segunda menor.",
    color: "♭2",
    chord: "m7, sus♭9",
    use: "El iii7 y los vamps oscuros. El acorde mayor un semitono arriba de la tónica confirma el color.",
  },
  Lidio: {
    shortcut: "Mayor con la cuarta aumentada.",
    color: "♯4",
    chord: "maj7♯11",
    use: "El IVmaj7 y cualquier maj7 que no resuelve. La ♯4 no roza con la tercera, por eso puedes sostenerla.",
  },
  Mixolidio: {
    shortcut: "Mayor con la séptima menor.",
    color: "♭7",
    chord: "7, 9, 13",
    use: "Dominantes sin alterar y vamps de blues, rock y funk.",
  },
  Eólico: {
    shortcut: "Es la menor natural.",
    color: "♭6",
    chord: "m7",
    use: "Tónica menor y vi7. La ♭6 tiende a bajar a la quinta.",
  },
  Locrio: {
    shortcut: "Menor natural con ♭2 y ♭5.",
    color: "♭5",
    chord: "m7♭5",
    use: "El vii y el iiø en menor. La ♭2 es áspera sobre el acorde; para sostener una novena usa locrio ♮2.",
  },
  "Menor armónica": {
    shortcut: "Menor natural con la séptima mayor.",
    color: "7",
    chord: "m(maj7)",
    use: "Da la sensible que resuelve en la tónica menor y un V7 mayor. Su sonido propio es el salto de ♭6 a 7.",
  },
  "Locrio ♮6": {
    shortcut: "Locrio con la sexta mayor.",
    color: "6",
    chord: "m7♭5",
    use: "El iiø de una cadencia menor cuando quieres anunciar ya la sensible de la tónica.",
  },
  "Jónico aumentado": {
    shortcut: "Mayor con la quinta aumentada.",
    color: "♯5",
    chord: "maj7♯5",
    use: "El ♭III de una tonalidad menor. Suena suspendido y vuelve a la tónica por la ♯5, que es su sensible.",
  },
  "Dórico ♯4": {
    shortcut: "Dórico con la cuarta aumentada.",
    color: "♯4",
    chord: "m7",
    use: "El iv de una tonalidad menor. Color balcánico y de cine; la ♯4 cae en la quinta.",
  },
  "Frigio dominante": {
    shortcut: "Frigio con la tercera mayor.",
    color: "3",
    chord: "7♭9, 7♭9♭13",
    use: "Dominante que resuelve en un acorde menor. El salto de ♭2 a 3 le da su color flamenco y oriental.",
  },
  "Lidio ♯2": {
    shortcut: "Lidio con la segunda aumentada.",
    color: "♯2",
    chord: "maj7♯11",
    use: "El ♭VI de una tonalidad menor. La ♯2 suena como tercera menor contra la mayor: color de blues sobre un maj7.",
  },
  Ultralocrio: {
    shortcut: "Alterada con la séptima disminuida.",
    color: "♭♭7",
    chord: "°7",
    use: "El disminuido que resuelve un semitono arriba, en la tónica menor.",
  },
  "Menor melódica": {
    shortcut: "Menor natural con sexta y séptima mayores.",
    color: "7",
    chord: "m6, m(maj7)",
    use: "Tónica menor de jazz. No tiene el salto de la armónica, así que fluye como una mayor con ♭3.",
  },
  "Dórico ♭2": {
    shortcut: "Dórico con la segunda menor.",
    color: "♭2",
    chord: "sus♭9, m7",
    use: "Dominante suspendido con ♭9: mantén la cuarta en lugar de la tercera.",
  },
  "Lidio aumentado": {
    shortcut: "Lidio con la quinta aumentada.",
    color: "♯5",
    chord: "maj7♯5",
    use: "Un maj7 brillante y sin reposo, para un final abierto o una tónica de paso.",
  },
  "Lidio dominante": {
    shortcut: "Mixolidio con la cuarta aumentada.",
    color: "♯4",
    chord: "7♯11, 9, 13",
    use: "Dominantes que no resuelven una quinta abajo: sustituto tritonal, ♭VII7 y el IV7 del blues.",
  },
  "Mixolidio ♭6": {
    shortcut: "Mixolidio con la sexta menor.",
    color: "♭6",
    chord: "9♭13",
    use: "Dominante hacia menor con novena natural: más dulce que el frigio dominante.",
  },
  "Locrio ♮2": {
    shortcut: "Locrio con la segunda mayor.",
    color: "2",
    chord: "m7♭5 con 9",
    use: "El iiø de jazz. La novena natural se puede sostener.",
  },
  Alterada: {
    shortcut: "Toca la menor melódica que está un semitono arriba del dominante.",
    color: "♭4",
    chord: "7alt",
    use: "Dominante con máxima tensión hacia su tónica. La ♭4 suena como tercera mayor; las demás son ♭9, ♯9, ♭5 y ♭13.",
  },
};
const majorSteps = [0, 2, 4, 5, 7, 9, 11];
/** 1 2 ♭3 …: each note against the major scale of the same tonic. */
export function scaleFormula(notes: number[]) {
  return notes.map((n, i) => {
    const d = n - majorSteps[i];
    return (d > 0 ? "♯".repeat(d) : "♭".repeat(-d)) + (i + 1);
  });
}
export const scaleById = (id: string) => scaleOptions.find((s) => s.id === id) ?? scaleOptions[0];
export const scaleByName = (name: string) => scaleOptions.find((s) => s.name === name);

const familyTonic: Record<string, string> = {
  Mayor: "mayor",
  "Menor armónica": "menor armónica",
  "Menor melódica": "menor melódica",
};
/** Mother scale of a mode, with every note spelled as the student reads it in the mode. */
const sharpNames: Record<number, string> = { 1: "C♯", 3: "D♯", 6: "F♯", 8: "G♯", 10: "A♯" };
export function scaleOrigin(root: number, id: string) {
  const scale = scaleById(id);
  const collection = collections.find((c) => c.name === scale.family)!;
  const position = scale.degree - 1;
  const formula = scaleFormula(scale.notes);
  // Of the two names of a black key, the one that writes the scale with fewer accidentals.
  const [notes] = [...(sharpNames[pc(root)] ? [undefined, sharpNames[pc(root)]] : [undefined])]
    .map((name) => scale.notes.map((n, i) => spell(root, n, String(i + 1), name)))
    .sort((a, b) => a.join("").length - b.join("").length);
  const tonic = pc(root - collection.notes[position]);
  // The mother scale has the same notes, starting at another one.
  const mother = collection.notes.map((_, i) => notes[(i - position + 7) % 7]);
  const own = position === 0;
  return {
    scale,
    ...lore[scale.name],
    formula,
    notes,
    family: familyTonic[scale.family],
    degree: degreeNames[position],
    position,
    tonic,
    tonicName: mother[0],
    mother,
    own,
    sentence: own
      ? notes[0] + " " + scale.name.toLowerCase() + " es su propia escala madre."
      : notes[0] +
        " " +
        scale.name.toLowerCase() +
        " es el " +
        degreeNames[position] +
        " grado de " +
        mother[0] +
        " " +
        familyTonic[scale.family] +
        ".",
    siblings: collection.modes.map((name, i) => ({
      name,
      root: pc(tonic + collection.notes[i]),
      rootName: mother[i],
      degree: degreeNames[i],
      id: scale.family + ":" + i,
    })),
  };
}
