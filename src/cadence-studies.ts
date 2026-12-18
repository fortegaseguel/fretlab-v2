import type { Example, Attack } from "./guided-material";
import type { HarmonySpan } from "./harmonic-map";
import { pc } from "./theory";
type Chord = [number, HarmonySpan["quality"]];
type Bar = (number | null)[];
type Study = {
  id: string;
  label: string;
  minor: boolean;
  chords: Chord[];
  theory: string;
  variants: { title: string; intention: string; bars: Bar[] }[];
};
// Pitches are semitones from C4, not fret numbers. Nulls are intentional rests.
// Each row is eight eighth-note slots; the fourth bar completes the cadence.
// Durations are notated values: an eighth, or a quarter when an on-beat note is followed by a rest slot.
export const cadenceStudies: Study[] = [
  {
    id: "cadence",
    label: "I–IV–V7–I",
    minor: false,
    chords: [
      [0, "major"],
      [5, "major"],
      [7, "7"],
      [0, "major"],
    ],
    theory:
      "La tónica establece el motivo; IV lo transforma y V7 introduce B y F, que pueden resolver hacia C y E.",
    variants: [
      {
        title: "Arpegios y notas objetivo",
        intention: "Repite el motivo de tres notas sobre cada acorde y deja respirar la llegada.",
        bars: [
          [0, 4, 7, null, 4, null, 0, null],
          [0, 5, 9, null, 5, null, 0, null],
          [-1, 2, 5, null, 2, null, -1, null],
          [0, 4, 7, null, 4, null, 0, null],
        ],
      },
      {
        title: "Motivo con notas de paso",
        intention: "Alterna notas del acorde con pasos diatónicos; B prepara C en el cuarto compás.",
        bars: [
          [0, null, 4, 5, 7, 4, 2, null],
          [0, null, 5, 7, 9, 5, 4, null],
          [-1, null, 2, 4, 5, 2, 0, -1],
          [0, 4, 7, null, 5, 4, 2, 0],
        ],
      },
      {
        title: "Aproximación cromática y respuesta",
        intention:
          "Rodea E con F y D♯ antes de la resolución; distingue el cromatismo de la armonía de base.",
        bars: [
          [0, 4, 7, null, 9, 7, 4, null],
          [5, 9, 12, null, 9, 7, 5, null],
          [7, 5, 2, -1, null, 2, 5, 3],
          [4, null, 7, 9, 7, 4, 2, 0],
        ],
      },
    ],
  },
  {
    id: "tonicMinor",
    label: "i–V7–i",
    minor: true,
    chords: [
      [0, "minor"],
      [7, "7"],
      [0, "minor"],
      [0, "minor"],
    ],
    theory:
      "El dominante mayor añade la sensible B a C menor. La menor armónica y la frigia dominante comparten esa colección.",
    variants: [
      {
        title: "La sensible y el arpegio menor",
        intention: "B conduce a C; contrasta la tercera menor E♭ con la tercera mayor B del dominante.",
        bars: [
          [0, 3, 7, null, 3, null, 0, null],
          [-1, 2, 5, null, 2, null, -1, null],
          [0, 3, 7, null, 3, null, 0, null],
          [3, 7, 3, null, 0, null, null, null],
        ],
      },
      {
        title: "Pentatónica y menor armónica",
        intention: "Mantén el contorno menor y activa A♭ y B en G7; A♭ baja a G.",
        bars: [
          [0, null, 3, 5, 7, 5, 3, null],
          [2, 5, 7, 8, 7, 5, 2, -1],
          [0, 3, 5, 7, 5, 3, 0, null],
          [3, 5, 7, null, 5, 3, 0, null],
        ],
      },
      {
        title: "Tensión ♭9 y enclosure",
        intention: "A♭ es ♭9 de G7; D y B rodean C justo antes de la llegada.",
        bars: [
          [0, 3, 7, null, 10, 7, 5, 3],
          [7, 8, 7, 5, 2, null, 2, -1],
          [0, null, 3, 5, 7, 5, 3, null],
          [7, 5, 3, 2, 0, null, null, null],
        ],
      },
    ],
  },
  {
    id: "jazz",
    label: "ii–V7–Imaj7 mayor",
    minor: false,
    chords: [
      [2, "m7"],
      [7, "7"],
      [0, "maj7"],
      [0, "maj7"],
    ],
    theory: "Dm7 comparte F con G7. C desciende a B; F puede bajar a E y B subir a C sobre la tónica.",
    variants: [
      {
        title: "Notas guía y reposo",
        intention: "C–B–C y F–F–E son rutas posibles. Escucha los apoyos con pausas.",
        bars: [
          [2, 5, 9, null, 0, null, 5, null],
          [-1, 2, 5, null, 2, null, -1, null],
          [0, 4, 7, null, 11, null, 4, null],
          [7, 4, 0, null, null, null, null, null],
        ],
      },
      {
        title: "Arpegios enlazados y novena",
        intention: "La novena E sobre Dm7 y A sobre G7 añaden color sin perder el objetivo E.",
        bars: [
          [2, 5, 9, 12, 9, 5, 4, 5],
          [7, 9, 11, 14, 11, 7, 5, 2],
          [4, 7, 11, 9, 7, 4, 2, null],
          [0, 4, 7, null, 4, 2, 0, null],
        ],
      },
      {
        title: "Enclosure de la tercera",
        intention: "F y D♯ rodean E al cambiar a Cmaj7; conserva el silencio como parte de la frase.",
        bars: [
          [5, 9, 12, null, 9, 5, 4, 5],
          [7, 11, 14, 17, 14, 11, 5, 3],
          [4, null, 7, 11, 9, 7, 4, null],
          [2, 4, 7, 4, 2, 0, null, null],
        ],
      },
    ],
  },
  {
    id: "minor",
    label: "iiø–V7–i menor",
    minor: true,
    chords: [
      [2, "m7b5"],
      [7, "7b9"],
      [0, "minor"],
      [0, "minor"],
    ],
    theory:
      "El iiø anticipa el modo menor. G7♭9 contiene B–D–F–A♭, estructura de séptima disminuida que dirige la resolución.",
    variants: [
      {
        title: "Semidisminuido, dominante y tónica",
        intention: "Escucha D–F–A♭–C, B–D–F y el regreso a C–E♭–G.",
        bars: [
          [2, 5, 8, null, 0, null, 5, null],
          [-1, 2, 5, null, 8, 5, -1, null],
          [0, 3, 7, null, 3, null, 0, null],
          [3, 7, 3, 0, null, null, null, null],
        ],
      },
      {
        title: "Disminuido sobre V7♭9",
        intention:
          "Usa B–D–F–A♭ sobre G7♭9; B sube a C en la llegada y A♭ vuelve como bordadura de G sobre la tónica.",
        bars: [
          [2, 5, 8, 12, 8, 5, 2, null],
          [-1, 2, 5, 8, 5, 2, 8, -1],
          [0, 3, 7, 8, 7, 5, 3, null],
          [7, 5, 3, 2, 0, null, null, null],
        ],
      },
      {
        title: "Cromatismo y resolución menor",
        intention:
          "F y D rodean E♭; B anticipa C como sensible. No confundas estas notas de paso con un cambio de acorde.",
        bars: [
          [2, 5, 8, null, 12, 8, 5, 2],
          [-1, 2, 5, 8, 7, 5, 5, 2],
          [3, null, 7, 8, 7, 5, 3, null],
          [5, 3, 2, -1, 0, null, null, null],
        ],
      },
    ],
  },
];
export function designedCadence(id: string, root: number, variant: number): Example {
  const study = cadenceStudies.find((s) => s.id === id);
  if (!study) throw new Error("No hay un estudio diseñado para esta progresión.");
  const v =
    study.variants[((variant % study.variants.length) + study.variants.length) % study.variants.length];
  const attacks: Attack[] = v.bars.flatMap((bar, i) =>
    bar.flatMap((n, j) =>
      n === null
        ? []
        : [
            {
              notes: [60 + pc(root) + n],
              beat: i * 4 + j * 0.5,
              duration: j % 2 === 0 && bar[j + 1] === null ? 1 : 0.5,
            },
          ],
    ),
  );
  const chords: HarmonySpan[] = study.chords.map(([offset, quality], i) => ({
    root: pc(root + offset),
    quality,
    start: i * 1920,
    end: (i + 1) * 1920,
    origin: "pedagogical",
  }));
  return {
    title: study.label + " · " + v.title,
    intention: v.intention,
    attacks,
    chords,
    root: pc(root),
    meter: 4,
    beats: 16,
  };
}
