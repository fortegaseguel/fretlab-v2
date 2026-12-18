import type { Attack, Example } from "./guided-material";
import type { HarmonySpan } from "./harmonic-map";
import type { StyleId } from "./style-backing";

// Complete phrases for players who already know the concept. Each token is
// pitches:value. Values are h, q, e, s (sixteenth) and t (triplet eighth).
// A trailing dot lengthens the value. "r" rests. Pitches sound as written (C4 = 60).
export const values: Record<string, number> = {
  w: 4,
  h: 2,
  "h.": 3,
  q: 1,
  "q.": 1.5,
  e: 0.5,
  "e.": 0.75,
  s: 0.25,
  t: 1 / 3,
};
const names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
const flats: Record<string, string> = { Db: "C#", "D#": "Eb", Gb: "F#", Ab: "G#", "A#": "Bb" };
export const pitchClass = (name: string) => names.indexOf(flats[name] ?? name);
export const midi = (text: string) => {
  const pc = pitchClass(text.slice(0, -1));
  if (pc < 0) throw new Error("Nota inválida " + text);
  return pc + 12 * (Number(text.slice(-1)) + 1);
};
type Bar = [root: string, quality: HarmonySpan["quality"], music: string];

export function work(
  title: string,
  intention: string,
  root: string,
  style: StyleId,
  tempo: number,
  bars: Bar[],
): Example {
  const attacks: Attack[] = [];
  bars.forEach(([, , music], i) => {
    let beat = i * 4;
    for (const token of music.split(" ")) {
      const [pitches, value] = token.split(":");
      const duration = values[value];
      if (!duration) throw new Error(title + " · " + token);
      if (pitches !== "r") attacks.push({ notes: pitches.split("+").map(midi), beat, duration });
      beat += duration;
    }
    if (Math.abs(beat - (i + 1) * 4) > 1e-6) throw new Error(title + " · compás " + (i + 1));
  });
  return {
    title,
    intention,
    attacks,
    chords: bars.map(([chord, quality], i) => ({
      root: names.indexOf(chord),
      quality,
      start: i * 1920,
      end: (i + 1) * 1920,
      origin: "pedagogical",
    })),
    meter: 4,
    root: names.indexOf(root),
    beats: bars.length * 4,
    style,
    tempo,
  };
}

/** One study per unit, in the order of the catalogue. */
export const masterworks: Record<string, Example[]> = {
  sevenths: [
    work(
      "Solo tercera y séptima por el ciclo",
      "Dos notas bastan para oír ocho acordes. En cada cambio una voz se queda y la otra baja un grado. Colócalas como lo haría un guitarrista de sección: cortas y sin pisar el primer tiempo siguiente.",
      "A",
      "swing",
      120,
      [
        ["D", "m7", "F3+C4:q. F3+C4:e r:h"],
        ["G", "7", "r:e F3+B3:q. r:q F3+B3:q"],
        ["C", "maj7", "E3+B3:q. E3+B3:e r:h"],
        ["F", "maj7", "r:e E3+A3:q. r:q E3+A3:q"],
        ["B", "m7b5", "D3+A3:q. D3+A3:e r:h"],
        ["E", "7b9", "r:e D3+G#3:q. r:q D3+G#3:q"],
        ["A", "m7", "C3+G3:q. C3+G3:e r:h"],
        ["A", "m6", "r:e C3+F#3:q. C3+F#3:h"],
      ],
    ),
    work(
      "Línea de ocho compases: mayor y su relativa menor",
      "Los arpegios suben en tresillo y la bajada busca el acorde siguiente. Canta {Ab}→{G} al entrar en {C} y {F}→{E} al entrar en {A} menor: son las novenas bemoles de cada dominante.",
      "C",
      "swing",
      132,
      [
        ["D", "m7", "r:e D4:e F4:t A4:t C5:t E5:e D5:e C5:e A4:e"],
        ["G", "7b9", "G#4:e G4:e F4:e D4:e B3:e D4:e F4:e G#4:e"],
        ["C", "maj7", "G4:e E4:e G4:e B4:e D5:q. B4:e"],
        ["C", "maj7", "C5:e B4:e G4:e E4:e D4:h"],
        ["B", "m7b5", "r:e B3:e D4:t F4:t A4:t C5:e B4:e A4:e G4:e"],
        ["E", "7b9", "G#4:e F4:e D4:e B3:e G#3:e B3:e D4:e F4:e"],
        ["A", "m7", "E4:e C4:e E4:e G4:e B4:q. G4:e"],
        ["A", "m7", "A4:e G4:e E4:e C4:e B3:h"],
      ],
    ),
  ],
  modes: [
    work(
      "Dórico en semicorcheas",
      "El groove manda. Deja que los silencios pesen tanto como las notas y apoya {B}, que es la sexta de {D} menor y la tercera de {G}.",
      "D",
      "funk",
      92,
      [
        ["D", "m7", "r:e D4:s F4:s G4:e A4:e r:e C5:s A4:s B4:q"],
        ["G", "7", "B4:e A4:s G4:s F4:e D4:e r:q F4:s G4:s A4:e"],
        ["D", "m7", "A4:e C5:e D5:e. C5:s B4:e A4:e G4:s F4:s D4:e"],
        ["G", "7", "B3:e D4:e F4:s E4:s D4:e r:e C4:e D4:q"],
      ],
    ),
    work(
      "Menor armónica con fraseo vocal",
      "{G#} aparece solo sobre el dominante. El tresillo adorna la nota principal, así que tócalo ligero y sostén la llegada.",
      "A",
      "ballad",
      76,
      [
        ["A", "minor", "A4:e C5:e B4:t C5:t B4:t A4:q E4:q"],
        ["D", "minor", "F4:q. E4:e D4:e F4:e A4:q"],
        ["E", "7b9", "G#4:e B4:e D5:t C5:t B4:t A4:e G#4:e F4:q"],
        ["A", "minor", "E4:q. D4:e C4:e B3:e A3:q"],
      ],
    ),
  ],
  phrasing: [
    work(
      "Un enclosure en cada cambio",
      "Cada acorde se prepara desde el compás anterior o dentro del propio. Rodea el objetivo por arriba y por abajo, y acentúa la llegada, no el rodeo.",
      "C",
      "swing",
      138,
      [
        ["D", "m7", "r:e E4:e C#4:e D4:e F4:e A4:e C5:e A4:e"],
        ["G", "7", "C5:e Bb4:e B4:e G4:e F4:e D4:e F4:e Eb4:e"],
        ["C", "maj7", "E4:q G4:t B4:t D5:t A4:e F#4:e G4:q"],
        ["A", "7b9", "r:e Bb4:e A4:e G4:e E4:e C#4:e Bb3:e C#4:e"],
      ],
    ),
    work(
      "Un motivo, ocho compases",
      "La célula se presenta, se transpone, se desplaza un pulso y medio y finalmente se abre. Reconócela aunque cambien las notas.",
      "C",
      "fusion",
      96,
      [
        ["C", "maj7", "r:e E4:e G4:q A4:e G4:e r:q"],
        ["A", "m7", "r:e C4:e E4:q G4:e E4:e r:q"],
        ["D", "m7", "r:q r:e D4:e F4:q A4:q"],
        ["G", "7", "A4:e F4:e r:q B3:e D4:e r:q"],
        ["C", "maj7", "E4:e G4:e r:e E4:e r:q G4:e A4:e"],
        ["A", "m7", "G4:q. E4:e r:h"],
        ["D", "m7", "F4:e A4:e C5:q A4:e F4:e r:q"],
        ["G", "7", "B3:e D4:e F4:e E4:e D4:h"],
      ],
    ),
  ],
  styles: [
    work(
      "Blues de doce compases",
      "La forma completa, con vuelta por {F#}7 y {B} menor. La línea pasa de {C} a {C#} sobre {A}7, baja a {C} sobre {D}7 y deja aire para que la base responda.",
      "A",
      "blues",
      108,
      [
        ["A", "7", "r:e E4:e G4:e A4:e C5:e C#5:e A4:q"],
        ["D", "7", "r:e A4:e C5:e A4:e F#4:q r:q"],
        ["A", "7", "r:e E4:e G4:e A4:e C5:t A4:t G4:t E4:q"],
        ["A", "7", "G4:e E4:e C#4:e E4:e G4:h"],
        ["D", "7", "F#4:q r:e A4:e C5:e D5:e C5:e A4:e"],
        ["D", "7", "C5:q. A4:e F#4:q r:q"],
        ["A", "7", "C#4+G4:q r:e C#4+G4:e r:h"],
        ["F#", "7b9", "r:e G4:e E4:e C#4:e Bb3:e C#4:e E4:e G4:e"],
        ["B", "m7", "F#4:e D4:e F#4:e A4:e C#5:q B4:e A4:e"],
        ["E", "7", "G#4:e B4:e D5:e B4:e G#4:e F4:e E4:e D4:e"],
        ["A", "7", "C#4:e E4:e G4:e E4:e A4:q r:q"],
        ["E", "7", "D4+G#4:q. D4+G#4:e r:h"],
      ],
    ),
    work(
      "Acorde y respuesta en semicorcheas",
      "El acorde cae en el primer tiempo y la melodía contesta desde la segunda semicorchea. Los acordes bajan por grados sin cambiar de forma de pensar: tercera, quinta y séptima.",
      "C",
      "ballad",
      78,
      [
        ["F", "maj7", "A3+C4+E4:q r:s E4:s G4:s A4:s G4:e E4:e r:q"],
        ["E", "m7", "G3+B3+D4:q r:s D4:s E4:s G4:s B4:q. A4:e"],
        ["D", "m7", "F3+A3+C4:q r:s C4:s D4:s F4:s A4:e G4:e F4:q"],
        ["C", "maj7", "E3+G3+B3:q r:s B3:s D4:s E4:s G4:h"],
      ],
    ),
  ],
};
