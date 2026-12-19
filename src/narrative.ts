// The voice of the lessons: every one opens with what you have, what you add and what changes,
// gives a first gesture, stops to ask and ends by playing with a rule.
import { levelsFor } from "./course";
import { openingTexts, playTexts, stepTexts } from "./narrative-texts";
import { layerLessons } from "./units/layers";

export type Opening = { have: string; add: string; change: string; first?: string };
const read = (text: string): Opening[] =>
  text
    .trim()
    .split("\n")
    .map((line) => {
      const [have, add, change, first] = line.split("|").map((s) => s.trim());
      return { have, add, change, first };
    });
const parse = (texts: Record<string, string>) =>
  Object.fromEntries(Object.entries(texts).map(([chapter, text]) => [chapter, read(text)]));
export const openings: Record<string, Opening[]> = {
  ...parse(openingTexts),
  layers: layerLessons.map(({ have, add, change, tasks }) => ({ have, add, change, first: tasks[0] })),
};
export const stepOpenings = parse(stepTexts);

/** A game for the improvisation of lessons that do not write their own. */
export function playFor(chapter: string, unit: number): string {
  const list = playTexts[chapter] ?? playTexts.original;
  return list[unit % list.length];
}

/** The third stage is a stop: hear it before playing it. There is no score. */
export const stops = [
  "Parada: ¿puedes cantar la última nota de cada compás antes de tocarla? Si una se te escapa, quédate un rato con ese compás.",
  "Parada: toca el ejemplo sin mirar la tablatura hasta donde llegues. Donde te pierdas, abre «Practicar enlaces» y repite solo ese cambio.",
  "Parada: deja sonar la base e imagina la frase sin tocarla. Después tócala y compara con lo que imaginabas.",
];
export const stopFor = (unit: number) => stops[unit % stops.length];

/** Plain explanation for the original studies, whose own texts are kept as they were written. */
const originalIdeas: Record<string, string> = {
  "economy-minor-cadence":
    "Para ir del acorde menor a su dominante y volver no hace falta viajar. Casi todo lo que necesitas está a un traste: {G} sube a {G#} cuando llega {E}7 y después cae en {A}. Busca primero ese movimiento pequeño. La posición se ordena sola a su alrededor.",
  "application-am-e7-am":
    "La pentatónica de {A} menor funciona sobre los dos acordes, pero no los distingue. Basta una nota para que se oiga el cambio: {G#}, la tercera de {E}7. A partir de ahí puedes añadir tensiones una a una y notar cuánto empuja cada una hacia la vuelta.",
  transform:
    "Las escalas menores no son dibujos distintos que haya que memorizar por separado. Parte de la pentatónica, que ya tienes en los dedos, y cambia una nota cada vez. Así sabes qué dedo se mueve y qué color trae.",
  "minor-context":
    "Una escala no se elige para toda la canción: se ajusta cuando el acorde lo pide. Sobre {A}m y {D}m puedes quedarte en la menor natural. Cuando llega {E}7, sube {G} a {G#}. Al volver a {A}m, suelta esa nota y descansa.",
  economy:
    "Dos digitaciones pueden dar exactamente las mismas notas y sentirse muy distintas. Toca las dos. La mejor no es la más elegante en el papel, es la que te deja la mano libre para la nota siguiente.",
  "harmonic-use":
    "{A} menor armónica y {E} frigio dominante tienen las mismas siete notas. Cambia dónde descansas. Si el oído está en {E}7, todo tira hacia {A}m. No aprendas dos escalas: aprende a oír dos centros.",
  "melodic-use":
    "De la menor melódica salen muchos de los colores del jazz moderno. No hace falta una digitación para cada uno. Piensa en qué menor melódica estás y en qué acorde suena debajo. La misma mano sirve para una tónica menor, un dominante o un semidisminuido.",
  "pent-overlays":
    "El acorde no cambia; cambia el traste donde pones tu pentatónica. Cada sitio resalta notas distintas del mismo acorde: unas tranquilas y otras más coloridas. La digitación ya la sabes, así que puedes dedicar toda la atención al sonido.",
  "voice-leading":
    "Cuando cambia el acorde, busca la nota que menos se mueve. {C}, la séptima de {D}m7, baja a {B}, la tercera de {G}7. {F}, la séptima de {G}7, baja a {E}, la tercera de {C}maj7. Con ese hilo, los arpegios dejan de sonar a acordes sueltos.",
  "secondary-dominants":
    "{A}m7 pertenece a la tonalidad. Súbele la tercera, de {C} a {C#}, y se convierte en {A}7: un dominante que empuja hacia {D}m7. No has cambiado de casa, solo has abierto una puerta con más fuerza. Compara tres escalas para cruzarla.",
  "modal-interchange":
    "En {C} mayor, {F} es de la familia. {F}m viene de {C} menor, de visita. La única nota que cambia es {A}, que baja a {Ab} y sigue hasta {G}. Canta esas tres notas y ya entiendes el acorde prestado, antes de pensar en ninguna escala.",
  integrated:
    "Aquí se junta todo, pero no a la vez. Empieza con la pentatónica y un motivo. En cada versión añade un recurso y conserva el motivo. Si en algún momento dejas de oír tu idea, vuelve a la versión anterior: no pasa nada.",
  "bidirectional-i-v-i":
    "Solemos estudiar cómo se vuelve a casa y casi nunca cómo se sale. Aquí practicas los dos viajes. {D} baja a {C#} para entrar en {A}7, y {C#} sube a {D} para volver. {A} está en los dos acordes y te sirve de apoyo.",
};
export function originalIdea(chapter: string, unit: number) {
  return originalIdeas[levelsFor(chapter)[unit]?.id];
}
