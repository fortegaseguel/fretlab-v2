import { rewriteStudy } from "./workshops";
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
      "Casi todo lo que cantas sale de aquí. El I es casa. El IV se aleja un poco y el V7 trae dos notas con ganas de volver: {B} sube a {C} y {F} baja a {E}. Toca el mismo motivo en cada acorde y escucha cómo cambia su ánimo sin cambiar de forma.",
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
        intention:
          "Entre las notas del acorde hay pasos de la escala. {B} avisa de {C} justo antes del cuarto compás.",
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
          "{F} y {D#} rodean a {E} antes de llegar. {D#} no es del acorde y no importa: dura un instante.",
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
      "La casa ahora es menor, pero el dominante sigue siendo mayor. Para eso hace falta una nota que no está en la escala natural: {B}, la sensible. Sin ella el acorde se queda mirando; con ella empuja hacia {C}m. Es la razón de que exista la menor armónica.",
    variants: [
      {
        title: "La sensible y el arpegio menor",
        intention: "{B} empuja hacia {C}. Compara el color de {Eb}, en casa, con el de {B}, en el dominante.",
        bars: [
          [0, 3, 7, null, 3, null, 0, null],
          [-1, 2, 5, null, 2, null, -1, null],
          [0, 3, 7, null, 3, null, 0, null],
          [3, 7, 3, null, 0, null, null, null],
        ],
      },
      {
        title: "Pentatónica y menor armónica",
        intention: "La frase es la misma hasta que llega {G}7. Ahí entran {Ab} y {B}, y {Ab} cae en {G}.",
        bars: [
          [0, null, 3, 5, 7, 5, 3, null],
          [2, 5, 7, 8, 7, 5, 2, -1],
          [0, 3, 5, 7, 5, 3, 0, null],
          [3, 5, 7, null, 5, 3, 0, null],
        ],
      },
      {
        title: "Tensión ♭9 y enclosure",
        intention: "{Ab} es la ♭9 de {G}7. Después, {D} y {B} rodean a {C} justo antes de llegar.",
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
    theory:
      "Antes de la tensión, un acorde que la prepara. {D}m7 ya tiene {F}, que se queda quieta cuando llega {G}7. {C} baja a {B}. Después {F} baja a {E} y ya estás en casa. Son dos voces que se pasan el turno: sigue a una y oirás toda la progresión.",
    variants: [
      {
        title: "Notas guía y reposo",
        intention: "Hay dos hilos: {C}–{B}–{C} y {F}–{F}–{E}. Las pausas te dejan oírlos.",
        bars: [
          [2, 5, 9, null, 0, null, 5, null],
          [-1, 2, 5, null, 2, null, -1, null],
          [0, 4, 7, null, 11, null, 4, null],
          [7, 4, 0, null, null, null, null, null],
        ],
      },
      {
        title: "Arpegios enlazados y novena",
        intention: "{E} sobre {D}m7 y {A} sobre {G}7 son novenas: dan color de camino a {E}.",
        bars: [
          [2, 5, 9, 12, 9, 5, 4, 5],
          [7, 9, 11, 14, 11, 7, 5, 2],
          [4, 7, 11, 9, 7, 4, 2, null],
          [0, 4, 7, null, 4, 2, 0, null],
        ],
      },
      {
        title: "Enclosure de la tercera",
        intention: "{F} y {D#} rodean a {E} cuando llega {C}maj7. El silencio también es parte de la frase.",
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
      "Es el mismo viaje en menor. {D}m7♭5 ya avisa de lo que viene, porque trae {Ab}. Esa nota sigue en {G}7♭9 y solo se suelta al llegar, cuando cae a {G}. Si la mantienes en el oído durante los dos acordes, la progresión deja de parecer difícil.",
    variants: [
      {
        title: "Semidisminuido, dominante y tónica",
        intention: "Escucha {D}–{F}–{Ab}–{C}, después {B}–{D}–{F} y la vuelta a {C}–{Eb}–{G}.",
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
          "{B}–{D}–{F}–{Ab} dibujan {G}7♭9. {B} sube a {C} al llegar y {Ab} vuelve un momento para adornar a {G}.",
        bars: [
          [2, 5, 8, 12, 8, 5, 2, null],
          [-1, 2, 5, 8, 5, 2, 8, -1],
          [0, 3, 7, 8, 7, 5, 3, null],
          [7, 5, 3, 2, 0, null, null, null],
        ],
      },
      {
        title: "Cromatismo y resolución menor",
        intention: "{F} y {D} rodean a {Eb}, y {B} anuncia {C}. El acorde no cambia: son notas de paso.",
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
    intention: rewriteStudy(v.intention, pc(root)),
    attacks,
    chords,
    root: pc(root),
    meter: 4,
    beats: 16,
  };
}
