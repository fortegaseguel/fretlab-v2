import { formulas, rootName, spellIn, type HarmonySpan } from "./harmonic-map";
export const pc = (n: number) => ((n % 12) + 12) % 12;
export const collections = [
  {
    name: "Mayor",
    notes: [0, 2, 4, 5, 7, 9, 11],
    modes: ["Jónico", "Dórico", "Frigio", "Lidio", "Mixolidio", "Eólico", "Locrio"],
  },
  {
    name: "Menor armónica",
    notes: [0, 2, 3, 5, 7, 8, 11],
    modes: [
      "Menor armónica",
      "Locrio ♮6",
      "Jónico aumentado",
      "Dórico ♯4",
      "Frigio dominante",
      "Lidio ♯2",
      "Ultralocrio",
    ],
  },
  {
    name: "Menor melódica",
    notes: [0, 2, 3, 5, 7, 9, 11],
    modes: [
      "Menor melódica",
      "Dórico ♭2",
      "Lidio aumentado",
      "Lidio dominante",
      "Mixolidio ♭6",
      "Locrio ♮2",
      "Alterada",
    ],
  },
];
export const degreeNames = ["I", "II", "III", "IV", "V", "VI", "VII"];
export const chordDegrees: Record<HarmonySpan["quality"], string[]> = {
  major: ["1", "3", "5"],
  minor: ["1", "♭3", "5"],
  dim: ["1", "♭3", "♭5"],
  aug: ["1", "3", "♯5"],
  "7": ["1", "3", "5", "♭7"],
  m7: ["1", "♭3", "5", "♭7"],
  maj7: ["1", "3", "5", "7"],
  "7alt": ["1", "3", "♭5", "♭7", "♭9"],
  "7b9": ["1", "3", "5", "♭7", "♭9"],
  mMaj7: ["1", "♭3", "5", "7"],
  m6: ["1", "♭3", "5", "6"],
  m7b5: ["1", "♭3", "♭5", "♭7"],
  dim7: ["1", "♭3", "♭5", "♭♭7"],
};
const letters = ["C", "D", "E", "F", "G", "A", "B"],
  natural = [0, 2, 4, 5, 7, 9, 11],
  rootNames = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
export function spell(root: number, interval: number, degree: string, name = rootNames[pc(root)]) {
  const idx = letters.indexOf(name[0]),
    d = Number(degree.replace(/[^0-9]/g, "")),
    letter = (idx + d - 1) % 7;
  const diff = pc(root + interval - natural[letter]);
  const accidental = diff <= 6 ? "♯".repeat(diff) : "♭".repeat(12 - diff);
  return letters[letter] + accidental;
}
/** Chord tones take their name from the chord (A♯ over F♯7). Other notes follow the key. */
export function spellOver(pitch: number, h: HarmonySpan | undefined, tonic?: number) {
  const index = h ? formulas[h.quality].map(pc).indexOf(pc(pitch - h.root)) : -1;
  if (!h || index < 0) return spellIn(pitch, tonic);
  const name = spell(h.root, formulas[h.quality][index], chordDegrees[h.quality][index], rootName(h, tonic));
  return name.length > 2 ? spellIn(pitch, tonic) : name;
}
export function chordOrigins(h: HarmonySpan, tonic: number) {
  const intervals = formulas[h.quality].map(pc);
  return collections
    .flatMap((c) =>
      c.notes.map((_, i) => {
        const mother = pc(h.root - c.notes[i]);
        const mode = c.notes.map((n, j) => pc(c.notes[(i + j) % 7] - c.notes[i]));
        return {
          family: c.name,
          mother,
          mode: c.modes[i],
          degree: degreeNames[i],
          notes: mode,
          local: mother === pc(tonic),
          valid: intervals.every((n) => mode.includes(n)),
        };
      }),
    )
    .filter((x) => x.valid)
    .sort((a, b) => Number(b.local) - Number(a.local));
}
export function formation(h: HarmonySpan, name?: string) {
  return formulas[h.quality].map((n, i) => ({
    degree: chordDegrees[h.quality][i],
    semitones: n,
    note: spell(h.root, n, chordDegrees[h.quality][i], name),
  }));
}
export function chordExplanation(h: HarmonySpan) {
  switch (h.quality) {
    case "7alt":
      return "Dominante con tercera mayor y séptima menor; admite ♭9, ♯9, ♭5/♯11 y ♯5/♭13. La fórmula mostrada es un voicing posible, no todas las alteraciones simultáneas. La alterada nace del VII grado de la menor melódica situada un semitono arriba.";
    case "7b9":
      return "Dominante con novena menor añadida. Puede proceder del V grado de menor armónica; también existen otros contextos.";
    case "m7b5":
      return "Tríada disminuida más séptima menor. Frecuente como iiø de una cadencia menor.";
    case "dim7":
      return "Cuatro terceras menores que dividen la octava en partes iguales. Cualquiera de sus notas puede ser la fundamental. Equivale a un dominante con ♭9 sin su fundamental.";
    case "mMaj7":
      return "Tríada menor más séptima mayor, propia de las menores armónica y melódica.";
    case "m6":
      return "Tríada menor con sexta mayor añadida; compatible con dórico y menor melódica.";
    default:
      return "La estructura se construye por intervalos desde la fundamental. Las escalas compatibles no implican una única procedencia funcional.";
  }
}
