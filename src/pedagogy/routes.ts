import type { PrincipleId, RouteId } from "./model";
import { lessonList } from "./lessons";
import { coursePosition } from "./sequence";

// Eight routes cross the blocks. They are not separate courses: each one gathers lessons of the main
// course that share a dimension, so the student can follow one thread without losing the whole.
export type Route = {
  id: RouteId;
  title: string;
  /** Dimension of the course it belongs to (A structure, B language, C instrument). */
  dimension: "Estructura" | "Lenguaje" | "Instrumento";
  question: string;
  description: string;
  principle?: PrincipleId;
};

export const routes: Route[] = [
  {
    id: "mastil",
    title: "Mástil e intervalos",
    dimension: "Instrumento",
    question: "¿Dónde está cada nota y cómo llego a ella?",
    description:
      "Contar trastes, formas de intervalos, inversiones, CAGED, grupos de cuerdas y voicings: el mapa físico de todo lo que oyes.",
    principle: "intervalos",
  },
  {
    id: "terceras",
    title: "Construcción por terceras: acordes y arpegios",
    dimension: "Estructura",
    question: "¿Cómo se construye un acorde y cómo lo recorro?",
    description:
      "De la tercera a la tríada, de la tríada a la tétrada y de ahí a las extensiones, con sus arpegios y su conducción.",
    principle: "terceras",
  },
  {
    id: "frase",
    title: "Ritmo, fraseo y desarrollo melódico",
    dimension: "Lenguaje",
    question: "¿Cómo convierto notas en algo que alguien recuerde?",
    description:
      "Células rítmicas, silencio, pregunta y respuesta, contorno, motivos y su transformación, hasta el solo.",
    principle: "motivos",
  },
  {
    id: "color",
    title: "Escalas, modos y colores",
    dimension: "Lenguaje",
    question: "¿Qué escala pide este acorde y qué nota le da su color?",
    description:
      "Cada escala se presenta sobre el acorde que la pide: jónico y mixolidio en el I–V–I, lidio en el IV, dórico en el ii, las menores, el dominante alterado y las familias simétricas.",
    principle: "escalas",
  },
  {
    id: "oido",
    title: "Oído y reconocimiento musical",
    dimension: "Estructura",
    question: "¿Qué estoy oyendo y qué función cumple?",
    description:
      "Intervalos, calidades, reposo y tensión, grados y conducción. El oído comprueba lo que explica la teoría.",
    principle: "oido",
  },
  {
    id: "tecnica",
    title: "Técnica instrumental",
    dimension: "Instrumento",
    question: "¿Cómo lo toco con economía?",
    description:
      "Digitaciones, posiciones, saltos de cuerda, articulación, voicings drop y tocar melodía y acordes a la vez.",
  },
  {
    id: "estilos",
    title: "Estilos, repertorio e improvisación",
    dimension: "Lenguaje",
    question: "¿Cómo suena todo esto en música real?",
    description:
      "Canciones de cada bloque, estilos y construcción de solos. Las piezas vuelven más adelante para rearmonizarlas o improvisar sobre ellas.",
  },
  {
    id: "nofuncional",
    title: "Blues, armonía modal y organización no funcional",
    dimension: "Estructura",
    question: "¿Qué música no se explica con el I–V–I?",
    description:
      "Blues, vamps modales, riffs, pedales, bucles y paralelismo: el centro se fija por insistencia, color o ritmo, no por una dominante que resuelve.",
  },
];

/** Lessons of a route, in the order of the course. */
export const routeLessons = (id: RouteId) =>
  lessonList
    .filter((l) => l.routes.includes(id))
    .map((l) => l.id)
    .sort((a, b) => coursePosition(a) - coursePosition(b));
export const routeById = (id: RouteId) => routes.find((r) => r.id === id)!;
