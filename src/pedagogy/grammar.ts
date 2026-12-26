import type { PrincipleId } from "./model";
import { lessonList } from "./lessons";
import { coursePosition } from "./sequence";

// The grammar of FretLab: ten heuristics that connect what the student learns. They are teaching aids,
// not universal laws, so each one states where it stops being true.
export type Principle = {
  id: PrincipleId;
  phrase: string;
  explain: string;
  /** When it helps. */
  context: string;
  /** A sound that shows it, in MIDI notes from {C}: chords in a row, or a line when `line` is set. */
  sound: number[][];
  line?: boolean;
  /** What the sound is, in a few words. */
  heard: string;
  /** The diagram that shows it, when there is one. */
  visual?: "intervals" | "triad" | "fifths" | "guide" | "scale";
  related: PrincipleId[];
  limits: string;
  /** Lesson where it is introduced. Where it is reinforced comes from the lessons that name it. */
  introducedIn: string;
};

export const principles: Principle[] = [
  {
    id: "intervalos",
    phrase: "Por intervalos identifico",
    explain:
      "Dos notas se reconocen por la distancia entre ellas. Si sabes qué intervalo suena, sabes qué nota buscar, en el oído y en el mástil.",
    context: "Para sacar melodías de oído, encontrar una nota desde otra y leer los acordes como distancias.",
    sound: [[60], [64], [60], [67]],
    line: true,
    heard: "{C}–{E}, una tercera mayor, y {C}–{G}, una quinta justa.",
    visual: "intervals",
    related: ["terceras", "oido"],
    limits:
      "El mismo intervalo cambia de carácter según el acorde que suena debajo: una cuarta puede ser reposo o tensión.",
    introducedIn: "escuchar-antes-tocar",
  },
  {
    id: "terceras",
    phrase: "Por terceras construyo",
    explain:
      "Apila terceras sobre una nota y obtienes un acorde: tres notas, la tríada; cuatro, la tétrada; más, las extensiones.",
    context: "Para construir cualquier acorde de la escala y saber qué nota añadir para cambiar su color.",
    sound: [
      [60, 64, 67],
      [60, 64, 67, 71],
      [60, 64, 67, 71, 74],
    ],
    heard: "{C}, {C}maj7 y {C}maj9: una tercera más cada vez.",
    visual: "triad",
    related: ["arpegios", "intervalos"],
    limits:
      "Los acordes por cuartas, los cluster y los power chords no se construyen por terceras, y suenan bien igual.",
    introducedIn: "quinta-completa-triada",
  },
  {
    id: "arpegios",
    phrase: "Por arpegios me anclo",
    explain:
      "Las notas del acorde son los puntos de apoyo de una frase. Si llegas a ellas en los tiempos fuertes, la melodía dice el acorde.",
    context:
      "Para improvisar sobre cambios sin perderte y para que una frase suene a la armonía que tiene debajo.",
    sound: [[60], [64], [67], [71], [74], [71], [67], [64]],
    line: true,
    heard: "El arpegio de {C}maj7 con su novena: subir y bajar por los apoyos.",
    visual: "triad",
    related: ["terceras", "semitonos"],
    limits: "Solo arpegios suena a ejercicio. Las notas de paso y el ritmo son los que hacen frase.",
    introducedIn: "arpegios-triadas",
  },
  {
    id: "quintas",
    phrase: "Por quintas navego",
    explain:
      "Los grados de la tonalidad, ordenados por quintas, forman un camino: IV–I–V–II–VI–III–VII. Bajar una quinta entre fundamentales es el movimiento que más suena a llegar.",
    context:
      "Para prever adónde va una progresión, contar los pasos que faltan para casa y recorrer el círculo.",
    sound: [
      [57, 60, 64, 67],
      [50, 53, 57, 60],
      [55, 59, 62, 65],
      [48, 52, 55, 59],
    ],
    heard: "{A}m7, {D}m7, {G}7 y {C}maj7: tres quintas hacia abajo hasta casa.",
    visual: "fifths",
    related: ["semitonos", "modulaciones"],
    limits:
      "Entre el IV y el VII la quinta es disminuida. Y estar a una quinta no hace dominante a un acorde: sin sensible, el vi no es el V del ii.",
    introducedIn: "cadena-quintas",
  },
  {
    id: "semitonos",
    phrase: "Por semitonos conduzco y resuelvo",
    explain:
      "Al cambiar de acorde, la nota más cercana suele ser la mejor. La sensible sube medio tono y la séptima baja medio tono: así resuelve el dominante.",
    context: "Para enlazar acordes sin saltos, encontrar notas guía y aproximar una llegada.",
    sound: [
      [55, 59, 62, 65],
      [48, 52, 55, 60],
    ],
    heard: "{G}7 a {C}: {B} sube a {C} y {F} baja a {E}.",
    visual: "guide",
    related: ["quintas", "arpegios"],
    limits:
      "Es una tendencia, no una obligación. En el blues la séptima no resuelve, y en la guitarra la sensible a veces salta por comodidad.",
    introducedIn: "ivi-puerta",
  },
  {
    id: "escalas",
    phrase: "Por escalas y modos coloreo",
    explain:
      "La escala no se elige para toda la canción: cada acorde pide una, y la nota que la distingue es la que da su color.",
    context:
      "Para elegir qué tocar sobre cada acorde y distinguir un color diatónico de una tensión deliberada.",
    sound: [[67], [69], [71], [72], [74], [76], [77], [79]],
    line: true,
    heard: "La escala de {C} desde {G}: el mixolidio, el color del V.",
    visual: "scale",
    related: ["arpegios", "transformo"],
    limits:
      "No todas las escalas valen igual sobre un acorde. Las que salen de la tonalidad son colores prestados o tensiones que piden resolver.",
    introducedIn: "jonico-mixolidio",
  },
  {
    id: "transformo",
    phrase: "Por sustituciones y alteraciones transformo",
    explain:
      "Un acorde puede ocupar el sitio de otro si comparte sus notas importantes o su función. Alterar una nota cambia el color sin cambiar el camino.",
    context: "Para rearmonizar, variar una progresión conocida y entender acordes de fuera de la tonalidad.",
    sound: [
      [55, 59, 62, 65],
      [49, 53, 59, 63],
      [48, 52, 55, 59],
    ],
    heard: "{G}7 y su sustituto {D}♭7 llegan a la misma casa.",
    related: ["quintas", "semitonos"],
    limits: "Una sustitución cambia el sonido: no siempre conviene. La melodía decide si cabe o choca.",
    introducedIn: "familias-sustitucion",
  },
  {
    id: "motivos",
    phrase: "Por motivos desarrollo",
    explain:
      "Una idea pequeña, repetida con un cambio cada vez, da para una frase entera y hasta para un solo.",
    context: "Para improvisar con sentido, componer y recordar lo que tocas.",
    sound: [[67], [64], [65], [67], [69], [65], [67], [69], [71]],
    line: true,
    heard: "Un motivo de tres notas y su transposición un tono arriba.",
    related: ["escalas", "transformo"],
    limits: "Repetir sin cambiar nada cansa. Cambiar todo a la vez hace que la idea se pierda.",
    introducedIn: "una-nota-ritmos",
  },
  {
    id: "modulaciones",
    phrase: "Por modulaciones cambio de centro",
    explain:
      "Para mudarte de casa basta un acorde común a las dos o un dominante de la nueva. Tonicalizar es una visita; modular, una mudanza.",
    context: "Para seguir canciones que cambian de tonalidad y escribir puentes que lleven a otro sitio.",
    sound: [
      [48, 52, 55, 60],
      [57, 60, 64],
      [50, 54, 57, 60],
      [55, 59, 62, 67],
    ],
    heard: "{C}, {A}m como pivote, {D}7 y {G}: una mudanza a la casa vecina.",
    related: ["quintas", "transformo"],
    limits:
      "La frontera entre visitar y mudarse depende de cuánto dura y de si hay cadencia. Hay casos ambiguos.",
    introducedIn: "modulacion-pivote",
  },
  {
    id: "oido",
    phrase: "Por el oído verifico",
    explain:
      "Todo lo anterior se comprueba escuchando. Si una regla dice una cosa y el oído otra, vuelve a escuchar y pregúntate qué contexto falta.",
    context: "Siempre: antes de tocar, mientras tocas y cuando algo no suena como esperabas.",
    sound: [
      [48, 52, 55],
      [53, 57, 60],
      [55, 59, 62],
      [48, 52, 55],
    ],
    heard: "I–IV–V–I: casa, salida, tensión y casa.",
    related: ["intervalos", "semitonos"],
    limits: "El oído también se educa: lo que hoy suena raro puede sonar natural cuando lo conozcas.",
    introducedIn: "oido-funcional",
  },
];

export const principleById = (id: PrincipleId) => principles.find((p) => p.id === id)!;
/** Lessons where a principle comes back after it is introduced, in the order of the course. */
export const reinforcedIn = (id: PrincipleId) =>
  lessonList
    .filter((l) => l.principles.includes(id) && l.id !== principleById(id).introducedIn)
    .map((l) => l.id)
    .sort((a, b) => coursePosition(a) - coursePosition(b));
/**
 * The principle worth showing in a lesson: the one it introduces, or else the first it names. Only one,
 * so the lesson is not crowded with all of them.
 */
export function principleFor(lessonId: string, named: PrincipleId[]): Principle | undefined {
  const introduced = principles.find((p) => p.introducedIn === lessonId);
  return introduced ?? (named[0] ? principleById(named[0]) : undefined);
}
