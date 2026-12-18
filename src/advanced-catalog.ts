import { moreUnits } from "./units";
import { workshops } from "./workshops";
import { masterworks } from "./masterworks";
import { cadenceStudies, designedCadence } from "./cadence-studies";
import type { Example, Attack } from "./guided-material";
import type { HarmonySpan } from "./harmonic-map";
type Chord = [number, HarmonySpan["quality"]];
export type Unit = {
  title: string;
  theory: string;
  question?: string;
  answer?: string;
  challenge?: string;
  discover: string;
  practice: string;
  application: string;
  examples: Example[];
};
function phrase(
  title: string,
  intention: string,
  rows: (number | number[] | null)[],
  chords: Chord[],
  root = 0,
  step = 0.5,
): Example {
  const attacks: Attack[] = rows.flatMap((n, i) =>
    n === null ? [] : [{ notes: Array.isArray(n) ? n : [n], beat: i * step, duration: step }],
  );
  return {
    title,
    intention,
    attacks,
    chords: chords.map(([root, quality], i) => ({
      root,
      quality,
      start: i * 1920,
      end: (i + 1) * 1920,
      origin: "pedagogical",
    })),
    meter: 4,
    root,
    beats: Math.max(16, rows.length * step),
  };
}
const jazz: Chord[] = [
  [2, "m7"],
  [7, "7"],
  [0, "maj7"],
  [0, "maj7"],
];
const minor: Chord[] = [
  [9, "minor"],
  [4, "7"],
  [9, "minor"],
  [9, "minor"],
];
const soul: Chord[] = [
  [0, "maj7"],
  [9, "m7"],
  [2, "m7"],
  [7, "7"],
];
const vamp: Chord[] = [
  [2, "m7"],
  [2, "m7"],
  [2, "m7"],
  [2, "m7"],
];
const blues: Chord[] = [
  [9, "7"],
  [2, "7"],
  [9, "7"],
  [4, "7"],
];
const cells = (...bars: (number | number[] | null)[][]) => bars.flat();
export const advancedCatalog: Record<string, Unit[]> = {
  ...workshops,
  sevenths: [
    {
      title: "Tétradas y notas guía",
      theory:
        "Una tétrada añade una séptima a la tríada. La tercera y la séptima identifican la función con especial claridad. En {G}7, {B} y {F} resuelven hacia {C} y {E}.",
      discover: "Escucha primero las estructuras completas y luego las dos voces guía.",
      practice: "Conserva una voz común y localiza el semitono de resolución.",
      application: "Armoniza una melodía con tercera y séptima en los puntos de llegada.",
      examples: [
        phrase(
          "Cadencia con tétradas",
          "Escucha la diferencia entre m7, 7 y maj7.",
          [
            [50, 53, 57, 60],
            [47, 50, 53, 55],
            [48, 52, 55, 59],
            [48, 52, 55, 59],
          ],
          jazz,
          0,
          4,
        ),
        phrase(
          "Esqueleto de guías",
          "Tercera y séptima en registro próximo.",
          [
            [53, 60],
            [53, 59],
            [52, 59],
            [52, 60],
          ],
          jazz,
          0,
          4,
        ),
      ],
    },
    {
      title: "Arpegios y extensiones",
      theory:
        "Las notas del arpegio definen el acorde; novena y trecena añaden color. La extensión no sustituye automáticamente la tercera.",
      discover: "Sigue el arpegio y canta la nota que no pertenece a la tétrada.",
      practice: "Conecta el final del arpegio con el comienzo del siguiente.",
      application: "Añade extensiones breves a una melodía sin desplazar su nota principal.",
      examples: [
        phrase(
          "Arpegios conectados",
          "Cada compás desarrolla su propio acorde.",
          cells(
            [50, 53, 57, 60, 64, 60, 57, 53],
            [55, 59, 62, 65, 69, 65, 62, 59],
            [60, 64, 67, 71, 74, 71, 67, 64],
            [60, 62, 64, 67, 69, 67, 64, 60],
          ),
          jazz,
        ),
        phrase(
          "Guías con novenas",
          "Mantén el color de la novena sin perder función.",
          cells(
            [53, 57, 60, 64, null, 60, 57, 53],
            [59, 62, 65, 69, null, 65, 62, 59],
            [64, 67, 71, 74, null, 71, 67, 64],
            [62, 64, 67, 69, 67, 64, 62, 60],
          ),
          jazz,
        ),
      ],
    },
  ],
  modes: [
    {
      title: "Dórico y menor natural",
      theory:
        "El dórico tiene sexta mayor; el eólico tiene sexta menor. Sobre {D}m7, {B} natural es el color dórico y {Bb} caracteriza el eólico.",
      discover: "Identifica la sexta en dos frases con idéntico contorno.",
      practice: "Alterna ambas versiones en la misma región y resuelve hacia {D}.",
      application: "Construye una respuesta sobre un vamp menor.",
      examples: [
        phrase(
          "Dórico · sexta mayor",
          "{B} natural aporta luminosidad al vamp.",
          cells(
            [50, 53, 55, 57, 59, 57, 55, 53],
            [50, 53, 57, 59, 60, 59, 57, 53],
            [55, 57, 59, 60, 62, 60, 59, 57],
            [53, 55, 57, 59, 57, 53, 52, 50],
          ),
          vamp,
          2,
        ),
        phrase(
          "Eólico · sexta menor",
          "{Bb} cambia el color conservando la tónica.",
          cells(
            [50, 53, 55, 57, 58, 57, 55, 53],
            [50, 53, 57, 58, 60, 58, 57, 53],
            [55, 57, 58, 60, 62, 60, 58, 57],
            [53, 55, 57, 58, 57, 53, 52, 50],
          ),
          vamp,
          2,
        ),
      ],
    },
    {
      title: "Menor armónica y sensible",
      theory:
        "La menor armónica eleva la séptima. {G#} es tercera de {E}7 y sensible de {A} menor. No es necesario cambiar toda la colección durante toda la frase.",
      discover: "Compara {G} natural con {G#} al llegar a {A}.",
      practice: "Reserva la sensible para el dominante y resuélvela por semitono.",
      application: "Armoniza un final menor usando una nota guía.",
      examples: [
        phrase(
          "Pentatónica a sensible",
          "El segundo compás dirige la resolución.",
          cells(
            [57, 60, 62, 64, 67, 64, 62, 60],
            [59, 62, 64, 65, 64, 62, 59, 56],
            [57, 60, 64, 67, 64, 62, 60, 57],
            [60, 62, 64, 67, 64, 60, 59, 57],
          ),
          minor,
          9,
        ),
        phrase(
          "Frigio dominante",
          "{F} y {G#} son colores de {E}7; {F} baja a {E}.",
          cells(
            [57, 60, 64, 67, 64, 60, 62, 64],
            [65, 64, 62, 59, 56, 59, 64, 56],
            [57, 60, 64, 67, 69, 67, 64, 60],
            [62, 60, 59, 57, null, 60, 59, 57],
          ),
          minor,
          9,
        ),
      ],
    },
  ],
  phrasing: [
    {
      title: "Aproximaciones y enclosures",
      theory:
        "Una nota objetivo puede abordarse desde un vecino diatónico o cromático. Un enclosure rodea el objetivo antes de resolver. La tensión depende del acorde y del momento rítmico.",
      discover: "Identifica el objetivo {E} sobre {C}maj7.",
      practice: "Compara abordaje directo, cromático y desde ambos lados.",
      application: "Añade una aproximación antes de una llegada de la canción.",
      examples: [
        phrase(
          "Llegadas directas",
          "Arpegios y guías sin cromatismo.",
          cells(
            [50, 53, 57, 60, 57, 53, 52, 53],
            [55, 59, 62, 65, 62, 59, 57, 59],
            [64, 67, 71, 67, 64, 62, 60, null],
            [62, 64, 67, 64, 62, 60, null, null],
          ),
          jazz,
        ),
        phrase(
          "Enclosure de la tercera",
          "{F} y {D#} rodean {E} antes de su llegada.",
          cells(
            [50, 53, 57, 60, 57, 53, 52, 53],
            [55, 59, 62, 65, 62, 59, 65, 63],
            [64, 67, 71, 67, 65, 63, 64, null],
            [62, 64, 67, 64, 62, 60, null, null],
          ),
          jazz,
        ),
      ],
    },
    {
      title: "Motivo, silencio y síncopa",
      theory:
        "El motivo es una identidad rítmica y melódica. Repetirlo con silencios o desplazar su inicio puede generar una respuesta sin añadir notas nuevas.",
      discover: "Escucha los espacios entre los ataques.",
      practice: "Conserva el motivo y cambia el acento.",
      application: "Deja una respuesta instrumental entre dos fragmentos melódicos.",
      examples: [
        phrase(
          "Pregunta y respuesta",
          "El silencio separa dos ideas.",
          cells(
            [60, 64, 67, null, 64, null, null, null],
            [57, 60, 64, null, 60, null, null, null],
            [62, 65, 69, null, 65, null, null, null],
            [59, 62, 65, null, 64, 62, 60, null],
          ),
          soul,
        ),
        phrase(
          "Desplazamiento rítmico",
          "El motivo comienza en contratiempo.",
          cells(
            [null, 60, 64, 67, null, 64, null, null],
            [null, 57, 60, 64, null, 60, null, null],
            [null, 62, 65, 69, null, 65, null, null],
            [null, 59, 62, 65, 64, null, 62, 60],
          ),
          soul,
        ),
      ],
    },
  ],
  styles: [
    {
      title: "Blues: llamada y respuesta",
      theory:
        "El blues combina la pentatónica menor con acordes dominantes. La tercera menor melódica y la mayor armónica pueden coexistir como tensión expresiva.",
      discover: "Escucha la llamada sobre {A}7 y la respuesta sobre {D}7.",
      practice: "Mantén el motivo y cambia la nota de llegada según el acorde.",
      application: "Improvisa una respuesta de dos compases sobre una base blues.",
      examples: [
        phrase(
          "Blues con tercera menor y mayor",
          "La nota {C} natural contrasta con {C#} del acorde.",
          cells(
            [57, 60, 62, 63, 64, null, 62, 60],
            [62, 65, 67, 69, null, 67, 65, 62],
            [57, 60, 62, 64, 67, 64, 62, 60],
            [59, 62, 64, 68, 64, 62, 59, 57],
          ),
          blues,
          9,
        ),
        phrase(
          "Blues con dobles notas",
          "Terceras y sextas en los acentos.",
          cells(
            [[57, 60], null, [60, 64], null, [62, 65], 64, 62, 60],
            [[62, 65], null, [64, 67], null, 69, 67, 65, 62],
            [[57, 64], null, [60, 69], null, 67, 64, 62, 60],
            [59, 62, 64, 68, 64, 62, 59, 57],
          ),
          blues,
          9,
        ),
      ],
    },
    {
      title: "Neo soul: voz superior y color",
      theory:
        "Las séptimas y novenas, la continuidad de voces y las anticipaciones rítmicas permiten desarrollar una textura soul. No basta con tocar una escala sobre todos los acordes.",
      discover: "Sigue la voz superior a través de las inversiones.",
      practice: "Conserva las notas comunes y evita desplazar toda la mano.",
      application: "Añade acordes breves entre notas de una melodía tradicional.",
      examples: [
        phrase(
          "Shells y melodía",
          "Dos voces de apoyo y una nota superior.",
          cells(
            [[52, 59, 64], null, 67, 64, null, 62, 64, null],
            [[48, 55, 64], null, 67, 64, null, 60, 62, null],
            [[53, 60, 65], null, 69, 65, null, 64, 65, null],
            [[53, 59, 65], null, 69, 65, null, 62, 59, null],
          ),
          soul,
        ),
        phrase(
          "Línea superior ligada",
          "La misma armonía con un motivo más melódico.",
          cells(
            [64, 67, 69, 67, null, 64, 62, 64],
            [64, 67, 69, 67, null, 64, 60, 62],
            [65, 69, 72, 69, null, 65, 64, 65],
            [65, 67, 69, 65, 64, 62, 59, 60],
          ),
          soul,
        ),
      ],
    },
  ],
};

advancedCatalog.cadences = cadenceStudies.map((s) => ({
  title: s.label,
  theory: s.theory,
  discover: "Escucha la frase básica y localiza las notas objetivo.",
  practice:
    "Compara el motivo, las notas de paso y las aproximaciones. Mantén el contexto armónico y cambia la región.",
  application:
    "Traslada la interpretación al Playground para transportarla y experimentar sobre la misma progresión.",
  examples: s.variants.map((_, i) => designedCadence(s.id, 0, i)),
}));

for (const [chapter, works] of Object.entries(masterworks))
  works.forEach((e, i) => advancedCatalog[chapter][i].examples.push(e));

// The pentatonic and voice-leading chapters start with the original studies, which live elsewhere:
// `unitAt` in course.ts places these units after them.
for (const [chapter, units] of Object.entries(moreUnits))
  if (chapter !== "pent" && chapter !== "voice")
    advancedCatalog[chapter] = [...(advancedCatalog[chapter] ?? []), ...units];
