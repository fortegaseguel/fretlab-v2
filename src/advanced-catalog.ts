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
        "Una tétrada es una tríada con una nota más: la séptima. De las cuatro, hay dos que cuentan casi toda la historia: la tercera, que dice si es mayor o menor, y la séptima, que dice cuánta prisa tiene. En {G}7 son {B} y {F}. Las dos están deseando moverse medio tono, hacia {C} y {E}.",
      discover: "Escucha los acordes completos y después solo dos de sus voces. ¿Sigues reconociéndolos?",
      practice: "Busca la voz que se queda quieta y la que baja medio tono. Tócalas solas.",
      application: "Toca la canción y pon tercera y séptima solo debajo de las notas largas.",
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
        "El arpegio dice qué acorde es. La novena y la trecena dicen cómo te sientes al tocarlo. Son notas de color: preciosas, pero no sustituyen a la tercera, que es la que sitúa a quien escucha. Primero que se entienda el acorde. Después, dale brillo.",
      discover: "Sigue el arpegio y canta la nota que no pertenece a la tétrada.",
      practice: "Termina cada arpegio cerca de donde empieza el siguiente. Que no haya saltos al cambiar.",
      application: "Adorna la canción con una novena de vez en cuando. La melodía manda.",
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
        "Dos menores se diferencian en una sola nota: la sexta. Sobre {D}m7, {B} es la del dórico, más abierta. {Bb} es la del menor natural, más recogida. No hay una mejor que otra. Tócalas en la misma frase y decide cuál cuenta lo que tú quieres contar.",
      discover: "Dos frases casi iguales. Busca la única nota que las separa.",
      practice:
        "Alterna las dos sin mover la mano y termina siempre en {D}. Quédate con la que te apetezca repetir.",
      application: "Toca la canción y contéstale con una frase tuya en dórico.",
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
        "En menor natural, la séptima está a un tono de la tónica y llega sin prisa. Súbela medio tono y todo cambia: ahora empuja. En {A} menor esa nota es {G#}, la tercera de {E}7. No hace falta que la uses toda la frase. Guárdala para el dominante y verás cuánto pesa.",
      discover: "Compara {G} natural con {G#} al llegar a {A}.",
      practice: "Guarda la sensible para el dominante y deja que suba medio tono hasta casa.",
      application: "Busca un final de frase y prepáralo con una sola nota que empuje.",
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
        "Elige una nota a la que quieras llegar y acércate desde una vecina. Puede ser de la escala o estar a medio tono. Si tocas la de arriba y la de abajo antes de llegar, la rodeas. Eso se llama enclosure. No pasa nada porque la vecina roce con el acorde: dura poco y el oído la perdona en cuanto llegas.",
      discover: "Busca {E} sobre {C}maj7. Todo lo demás la prepara.",
      practice: "Llega a la misma nota de tres maneras: directa, desde medio tono y rodeándola.",
      application: "Elige una nota larga de la canción y acércate a ella desde una vecina.",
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
        "Un motivo es una idea pequeña que se reconoce. Puede tener tres notas. Repítelo, déjale sitio alrededor, empiézalo un poco antes o un poco después. Sin añadir una sola nota nueva, ya estás contando algo.",
      discover: "Escucha los huecos. Ahí es donde respira la frase.",
      practice: "Toca el motivo igual y acentúa otra nota. Parece una frase nueva.",
      application: "Toca un trozo de la canción, calla y contesta con tres notas tuyas.",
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
        "El blues vive en un roce: tú tocas la tercera menor y el acorde tiene la mayor. No lo arregles, es la gracia. Sobre eso, conversa. Haz una llamada corta, espera y contéstate. La respuesta puede ser casi igual, con otra nota final para el acorde nuevo.",
      discover: "Escucha la llamada sobre {A}7 y cómo se contesta sobre {D}7.",
      practice: "Repite tu motivo y cambia solo la última nota cuando cambie el acorde.",
      application: "Toca la canción como si fuera un blues: una frase suya y dos compases tuyos.",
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
        "En este estilo el acorde no acompaña, también canta. Fíjate en la nota más aguda de cada acorde: entre todas forman una melodía. Las séptimas y las novenas ponen el color, y llegar un poco antes del pulso pone el balanceo. No busques una escala para todo; sigue esa voz.",
      discover: "Canta la voz de arriba y deja que los acordes la sigan.",
      practice: "Antes de cambiar, mira qué dedos pueden quedarse donde están.",
      application: "Toca la canción y cuela un acorde corto en cada hueco.",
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
  discover: "Escucha la frase entera y canta la nota donde descansa.",
  practice:
    "Toca las tres versiones seguidas. La armonía es la misma: fíjate en cómo llega cada una a su nota.",
  application: "Llévate tu versión favorita a otra tonalidad. Si sigues oyendo la llegada, ya es tuya.",
  examples: s.variants.map((_, i) => designedCadence(s.id, 0, i)),
}));

for (const [chapter, works] of Object.entries(masterworks))
  works.forEach((e, i) => advancedCatalog[chapter][i].examples.push(e));

// The pentatonic and voice-leading chapters start with the original studies, which live elsewhere:
// `unitAt` in course.ts places these units after them.
for (const [chapter, units] of Object.entries(moreUnits))
  if (chapter !== "pent" && chapter !== "voice")
    advancedCatalog[chapter] = [...(advancedCatalog[chapter] ?? []), ...units];
