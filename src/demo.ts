import type { StyleId } from "./style-backing";
import { chordName } from "./harmonic-map";
import { analyzeRoles } from "./note-roles";
import type { Material } from "./session";
import { write, type Take } from "./units/build";

// The front page: the same four bars played in four ways, from one note to chords.
const CHORDS = ["Cmaj7", "A7", "Dm7", "G7"];
const bars = (...music: string[]) => music.map((m, i) => CHORDS[i] + " | " + m).join("; ");
const take = (...t: Take) => write("C swing 116", t);

export type DemoTake = {
  label: string;
  /** {n} is the name of the note n as the neck writes it; [n], the chord of the bar n. */
  says: string;
  chapter: string;
  learn: string;
  example: ReturnType<typeof write>;
};
export const demoTakes: DemoTake[] = [
  {
    label: "Una nota",
    says: "Una nota por acorde: {0}, {1}, {2} y {3}. Bajan casi sin moverse y ya se oye la historia entera.",
    chapter: "layers",
    learn: "Empezar por aquí",
    example: take("Una nota", "", bars("E4:h./v r:q", "C#4:h./v r:q", "C4:h./v r:q", "B3:h./v r:q")),
  },
  {
    label: "Una frase",
    says: "Las mismas notas de apoyo, ahora con camino entre ellas. Esto ya se puede cantar.",
    chapter: "phrasing",
    learn: "Aprender a frasear",
    example: take(
      "Una frase",
      "",
      bars(
        "r:e G4 E4 D4 E4:q. G4:e",
        "E4:e C#4 A3 C#4 E4:q G4/v",
        "F4:q. E4:e D4 C4 A3:q",
        "B3:e D4 F4 A4 G4:h/v",
      ),
    ),
  },
  {
    label: "Con color",
    says: "Entran notas de fuera: {0} empuja hacia {1} y {22} aprieta el [3]. Duran poco y por eso brillan.",
    chapter: "chromatic",
    learn: "Aprender a usarlas",
    example: take(
      "Con color",
      "",
      bars(
        "D#4:e E4/s G4 B4 A4:q G4",
        "Bb4:e G4 E4 C#4 D4:t D#4:t E4:t C#4:q",
        "D4:e F4 A4 C5 B4:t A4:t F4:t E4:q",
        "Ab4:e F4 D4 B3 D4 F4 E4:q/v",
      ),
    ),
  },
  {
    label: "En acordes",
    says: "La melodía va arriba y la armonía debajo, en la misma mano. Una guitarra que se acompaña sola.",
    chapter: "harmony",
    learn: "Aprender a armonizar",
    example: take(
      "En acordes",
      "",
      bars(
        "E3+B3+D4:q. E3+B3+E4:e r:q E3+B3+D4:q",
        "G3+C#4+F4:q. G3+C#4+E4:e r:h",
        "F3+C4+E4:q. F3+C4+D4:e r:q F3+C4+E4:q",
        "F3+B3+E4:q. F3+B3+Eb4:e F3+B3+D4:h",
      ),
    ),
  },
];
/** Bands that play the same four bars, each at its own tempo. */
export const demoBands: { style: StyleId; label: string; bpm: number }[] = [
  { style: "swing", label: "Jazz swing", bpm: 116 },
  { style: "latin", label: "Latin", bpm: 104 },
  { style: "funk", label: "Funk", bpm: 92 },
  { style: "ballad", label: "Balada", bpm: 72 },
];
/** Where the hand stays in C. */
export const demoRegion = [2, 10] as const;
/** The sentence of a take with the names that the neck shows in the key of the student. */
export function demoSentence(says: string, { score, harmony = [], root }: Material) {
  const names = [...analyzeRoles(score.events, harmony, root).values()].map((r) => r.name);
  return says
    .replace(/\{(\d+)\}/g, (_, n: string) => names[+n])
    .replace(/\[(\d+)\]/g, (_, n: string) => chordName(harmony[+n], root));
}
