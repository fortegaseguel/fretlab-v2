import type { ReferenceRequest } from "./reference";

// What is new in FretLab, week by week, for the people testing the beta. The newest week goes
// first. Each week starts on a Monday. Write it to the person, de tú, as in docs/VOZ.md, and say
// where to find each thing: the link opens it. The guide for adding a week is docs/NOVEDADES.md.

/** Where a piece of news opens. Only one of lesson, chapter, space, tool or reference. */
export type NewsLink = {
  /** A lesson: its chapter and its exact title. */
  lesson?: [chapter: string, title: string];
  chapter?: string;
  space?: "study" | "playground" | "jam" | "atlas" | "library";
  /** A Playground tool, by its id. */
  tool?: string;
  reference?: ReferenceRequest;
  /** Preferences to set before opening, so the place opens on the right view. */
  prefs?: Record<string, unknown>;
};
export type NewsItem = { title: string; text: string; link?: NewsLink };
export type NewsWeek = { week: string; items: NewsItem[] };

export const news: NewsWeek[] = [
  {
    week: "2026-12-21",
    items: [
      {
        title: "Cuatro voces nuevas para el narrador",
        text: "Elige entre dos voces de mujer y dos de hombre, de Argentina, México y España. Suenan igual en cualquier equipo y conviven con las de tu navegador.",
        link: { space: "study" },
      },
      {
        title: "Un narrador que te lee la lección",
        text: "Actívalo arriba de cada lección: una voz lee la idea y la tarea de cada subunidad. Puedes pausarlo, cambiar la velocidad o apagarlo.",
        link: { space: "study" },
      },
      {
        title: "Subunidades junto al mástil",
        text: "Escucha, Entiende, Cambia y Úsalo están justo encima del mástil, con su ejemplo y su tarea en una línea, y también en el recorrido.",
        link: { space: "study" },
      },
      {
        title: "Aprender, reorganizado por relaciones",
        text: "Un Capítulo 0 y siete bloques que crecen desde el I–V–I. Cada lección dice qué reutiliza y qué abre. El avance anterior empieza de cero.",
        link: { space: "study" },
      },
      {
        title: "Capítulo 0: cómo aprenderás música",
        text: "Siete lecciones cortas: reposo y tensión, una idea que crece, tu mapa del curso y tu primera vez tocando sobre un I–V–I.",
        link: { lesson: ["welcome", "Qué es FretLab: entender en vez de memorizar"] },
      },
      {
        title: "Grados por quintas",
        text: "IV–I–V–II–VI–III–VII en cualquier tonalidad: el camino a casa, los sustitutos y el dominante de cada grado, con sus notas en el mástil.",
        link: { tool: "degrees" },
      },
      {
        title: "Qué escala sobre cada acorde, por orden",
        text: "En Analizar, cada acorde trae sus escalas ordenadas: primero lo que suena dentro, después lo prestado y al final la tensión.",
        link: { lesson: ["spiral", "Tensiones disponibles y notas a evitar en el ii–V–I"] },
      },
      {
        title: "Rutas y mapa del curso en el Atlas",
        text: "Ocho rutas cruzan los bloques: mástil, acordes, fraseo, escalas, oído, técnica, estilos y música que no resuelve.",
        link: { space: "atlas", prefs: { "atlas.section": "course" } },
      },
      {
        title: "Un Guitar Pro, una pieza",
        text: "Si el archivo trae guitarra, bajo y más pistas, entra como una sola pieza: eliges qué pista ver y practicar en Mi biblioteca, en FretJam y en el Playground.",
        link: { space: "library" },
      },
      {
        title: "Probar en una lección",
        text: "Desde Consulta, desde Más sobre esto y desde el Playground: un botón te lleva a las lecciones donde se usa eso que miras.",
        link: { reference: { tab: "scales" } },
      },
      {
        title: "Ocho modos nuevos de las escalas menores",
        text: "Del locrio ♮6 al lidio aumentado, al final del capítulo de modos: cada uno con su acorde, sus frases y su pieza.",
        link: { lesson: ["modes", "Locrio ♮6: el iiø de la menor"] },
      },
      {
        title: "Contar trastes ahora suena",
        text: "El taller tiene reproductor: oyes la nota y su intervalo en cada lugar, o solo la nota del reto.",
        link: { tool: "frets" },
      },
      {
        title: "El círculo de quintas, girable y en las lecciones",
        text: "En las lecciones de armonía, el círculo sigue los acordes mientras suenan y lo recorres con ◀ ▶. En Consulta lo giras para cambiar de tonalidad y armas tu propio camino.",
        link: { lesson: ["cadences", "El círculo de quintas en grados"] },
      },
      {
        title: "Pentatónicas, blue notes y cuatro formas de blues",
        text: "La escala de blues mayor, qué hace cada blue note sobre cada acorde, y el blues menor, con cambio rápido, de jazz y de ocho compases.",
        link: { lesson: ["pent", "La escala de blues mayor"] },
      },
      {
        title: "Las escalas de blues en Consulta",
        text: "Pentatónica menor y mayor, blues menor y mayor: sus notas, su blue note y una posición en el mástil.",
        link: { reference: { tab: "scales" }, prefs: { "scales.kind": "blues" } },
      },
      {
        title: "Dentro, fuera y regreso",
        text: "Tocar fuera a propósito y volver: side-stepping, pentatónicas superpuestas y el ii–V que se escapa medio tono.",
        link: { lesson: ["chromatic", "Dentro, fuera y regreso"] },
      },
      {
        title: "Drop 3 y la menor armónica en drop 2",
        text: "Las tétradas de la escala en drop 3 y la menor armónica en drop 2, en una zona del mástil.",
        link: { lesson: ["navigation", "Las tétradas de la escala en drop 3"] },
      },
      {
        title: "Mapas armónicos",
        text: "Acordes dentro de acordes, qué escala va sobre cada acorde, caminos a casa y modos paralelos. Al tocar una escala ves su digitación.",
        link: { reference: { tab: "maps", view: "inside" } },
      },
      {
        title: "Tétradas y arpegios en una posición",
        text: "Un taller en Playground: eliges el acorde, ves su forma y su arpegio en la misma zona y la práctica lo sigue.",
        link: { tool: "position" },
      },
      {
        title: "Contar trastes entre cuerdas",
        text: "Otro taller para encontrar una nota en la cuerda de al lado sin perderte, con retos rápidos.",
        link: { tool: "frets" },
      },
      {
        title: "Tu biblioteca, más grande",
        text: "Importa una carpeta entera de Guitar Pro. Tus piezas aparecen también en el Repertorio aplicado.",
        link: { space: "library" },
      },
      {
        title: "Comentarios en FretJam",
        text: "Activa «Comentarios» y verás qué pasa en cada compás y qué función tiene cada acorde, como en las lecciones.",
        link: { space: "jam" },
      },
      {
        title: "Atlas por dificultad",
        text: "Ordena las habilidades y los conceptos de más fácil a más difícil.",
        link: { space: "atlas" },
      },
    ],
  },
  {
    week: "2026-12-14",
    items: [
      {
        title: "Una pieza final en cada lección",
        text: "Cada lección termina con una pieza para tocar con la banda, con karaoke de acordes y la idea de cada compás.",
        link: { chapter: "layers" },
      },
      {
        title: "Por capas: una nota, dos, tres",
        text: "El primer capítulo: fundamental, tercera y quinta sobre una progresión, sumando una cosa cada vez.",
        link: { chapter: "layers" },
      },
      {
        title: "Intercambio modal",
        text: "Acordes prestados de los modos paralelos, con su color y su camino de vuelta.",
        link: { chapter: "interchange" },
      },
      {
        title: "Guitarras grabadas",
        text: "Los ejemplos suenan con una eléctrica y una española de nylon grabadas de verdad.",
      },
      {
        title: "Todo empieza en do",
        text: "La tonalidad que elijas se mantiene en toda la app, de una lección a otra y en Consulta.",
      },
    ],
  },
];

const months = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
/** «semana del 21 de diciembre». */
export function weekLabel(week: string) {
  const [, m, d] = week.split("-").map(Number);
  return "semana del " + d + " de " + months[m - 1];
}
/** The latest week, or none if there is nothing to tell. */
export const latestWeek = news[0];
