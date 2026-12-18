// Progressive catalogue (base specification). Each existing chapter lives in exactly one level.
// Topic status is declared honestly: "ok" = lesson material exists, "partial" = covered only in part or by a tool,
// "pending" = not implemented. Status describes content availability, not verified learning.
export type TopicStatus = "ok" | "partial" | "pending";
export type Topic = { title: string; status: TopicStatus; chapter?: string; where?: string };
export type Level = { id: string; title: string; chapters: string[]; topics: Topic[]; playground?: boolean };
export const chapterLabels: Record<string, string> = {
  navigation: "Rutas y posiciones",
  development: "Desarrollo melódico y ritmo",
  chromatic: "Cromatismos y disminuidos de paso",
  colors: "Escalas sobre el dominante",
  timing: "El momento de resolver",
  interchange: "Intercambio modal",
  harmony: "Estructuras superiores y voicings",
  solos: "Del motivo al solo",
  layers: "Por capas: una nota, dos, tres",
  thirds: "Intervalos y segunda voz",
  triads: "Tríadas y construcción",
  sevenths: "Tétradas y arpegios",
  pent: "Pentatónicas y fraseo",
  phrasing: "Construcción de frases",
  modes: "Modos y escalas menores",
  voice: "Conducción y resolución",
  cadences: "Cuatro progresiones de referencia",
  original: "Estudios de lenguaje",
  styles: "Estilos",
  repertoire: "Repertorio aplicado",
};
export const curriculum: Level[] = [
  {
    id: "n1",
    title: "Nivel 1 · Fundamentos y lenguaje musical",
    chapters: ["layers", "thirds", "triads", "sevenths"],
    topics: [
      { title: "Fundamental, tercera y quinta sobre una progresión", status: "ok", chapter: "layers" },
      { title: "Ritmo, anticipación y retraso con pocas notas", status: "ok", chapter: "layers" },
      { title: "Intervalos ascendentes y descendentes", status: "ok", chapter: "thirds" },
      { title: "Inversiones interválicas", status: "ok", chapter: "thirds" },
      { title: "Construcción y reconocimiento de tríadas", status: "ok", chapter: "triads" },
      {
        title: "Tríadas en distintos grupos de cuerdas",
        status: "partial",
        chapter: "triads",
        where: "Selector de cuerdas; faltan etapas por grupo",
      },
      { title: "Inversiones y economía de movimiento", status: "partial", chapter: "triads" },
      { title: "Construcción de tétradas", status: "ok", chapter: "sevenths" },
      {
        title: "Relación entre escalas, acordes y arpegios",
        status: "ok",
        chapter: "sevenths",
        where: "Fundamentos: escala, armonización y arpegios",
      },
    ],
  },
  {
    id: "n2",
    title: "Nivel 2 · Navegación armónica del mástil",
    chapters: ["navigation"],
    topics: [
      {
        title: "Visualización mediante CAGED",
        status: "partial",
        chapter: "navigation",
        where: "Rutas y posiciones y formas mayores en Playground",
      },
      { title: "Superposición de tríadas y escalas", status: "ok", chapter: "navigation" },
      { title: "Conexión entre posiciones", status: "ok", chapter: "navigation" },
      { title: "Arpegios verticales, horizontales y diagonales", status: "ok", chapter: "navigation" },
      {
        title: "Saltos de cuerda",
        chapter: "navigation",
        status: "ok",
        where: "Configuración instrumental · exigir salto",
      },
      {
        title: "Selección de digitaciones eficientes",
        status: "partial",
        where: "Motor de región y extensión",
      },
      {
        title: "Seguimiento de acordes dentro de una región delimitada",
        status: "partial",
        where: "Región + notas del acorde en el instrumento",
      },
    ],
  },
  {
    id: "n3",
    title: "Nivel 3 · Construcción de frases musicales",
    chapters: ["pent", "phrasing", "development", "chromatic"],
    topics: [
      {
        title: "Notas objetivo",
        status: "ok",
        chapter: "cadences",
        where: "Funciones de las notas en el instrumento",
      },
      { title: "Notas de paso y cromatismos", status: "ok", chapter: "chromatic" },
      { title: "Aproximaciones diatónicas y cromáticas", status: "ok", chapter: "chromatic" },
      { title: "Disminuidos de paso", status: "ok", chapter: "chromatic" },
      {
        title: "Añadir cromatismos a cualquier ejercicio",
        status: "ok",
        where: "Añadir color, en la barra de cada lección",
      },
      { title: "Enclosures superiores, inferiores y combinados", status: "ok", chapter: "development" },
      { title: "Secuencias interválicas", status: "ok", chapter: "development" },
      { title: "Desarrollo y transformación de motivos", status: "partial", chapter: "pent" },
      { title: "Fraseo rítmico", status: "ok", chapter: "development" },
      {
        title: "Articulaciones y expresión",
        status: "partial",
        where: "Playground · Interpretación expresiva y comparación A/B en pistas importadas",
      },
    ],
  },
  {
    id: "n4",
    title: "Nivel 4 · Escalas y aplicación armónica",
    chapters: ["modes", "colors"],
    topics: [
      { title: "Escalas mayores, menores y pentatónicas", status: "partial", chapter: "modes" },
      { title: "Modos relativos y paralelos", status: "partial", chapter: "modes" },
      { title: "Menor armónica y melódica", status: "ok", chapter: "modes" },
      {
        title: "Comparación por intervalos característicos",
        status: "partial",
        chapter: "modes",
        where: "Comparación de escalas menores",
      },
      {
        title: "Escalas aplicables según acordes y voicings",
        status: "partial",
        chapter: "colors",
        where: "Notas de la frase · comparar escalas madres",
      },
      { title: "Notas comunes y diferenciales", status: "partial", where: "Playground · comparar escalas" },
      {
        title: "Combinación de escalas sin abandonar una región del mástil",
        status: "partial",
        chapter: "original",
      },
    ],
  },
  {
    id: "n5",
    title: "Nivel 5 · Progresiones y resoluciones",
    chapters: ["cadences", "voice", "timing"],
    topics: [
      { title: "Las cuatro progresiones de referencia", status: "ok", chapter: "cadences" },
      { title: "Función armónica de los acordes", status: "partial", chapter: "cadences" },
      { title: "Conducción de voces", status: "ok", chapter: "voice" },
      { title: "Notas guía", status: "ok", chapter: "voice" },
      {
        title: "Resoluciones por semitono, tono y otros intervalos",
        status: "ok",
        chapter: "cadences",
        where: "Diagrama de resoluciones",
      },
      { title: "Relaciones melódicas bidireccionales", status: "ok", chapter: "cadences" },
      {
        title: "Tensiones, anticipaciones y resoluciones retardadas",
        status: "ok",
        chapter: "timing",
      },
      {
        title: "Resoluciones alternativas",
        status: "partial",
        chapter: "cadences",
        where: "Modificar progresión",
      },
    ],
  },
  {
    id: "n6",
    title: "Nivel 6 · Expansión del vocabulario armónico",
    chapters: ["original", "interchange", "harmony"],
    topics: [
      { title: "Dominantes secundarios", status: "ok", chapter: "original" },
      { title: "Sustituciones tritonales", status: "ok", chapter: "harmony" },
      { title: "Dominantes alterados", status: "partial", chapter: "original" },
      { title: "Disminuidos sobre dominantes", status: "ok", chapter: "cadences" },
      { title: "Intercambio modal", status: "ok", chapter: "interchange" },
      { title: "Superposición de tríadas y arpegios", status: "partial", chapter: "original" },
      { title: "Estructuras superiores", status: "ok", chapter: "harmony" },
      {
        title: "Armonización y rearmonización",
        status: "partial",
        chapter: "cadences",
        where: "Modificar progresión",
      },
      { title: "Voicings abiertos, cerrados, drop 2 y drop 3", status: "ok", chapter: "harmony" },
    ],
  },
  {
    id: "n7",
    title: "Nivel 7 · Integración musical",
    chapters: ["styles", "repertoire", "solos"],
    topics: [
      { title: "Improvisación sobre progresiones", status: "partial", chapter: "original" },
      { title: "Combinación de arpegios, escalas y cromatismos", status: "partial", chapter: "cadences" },
      { title: "Desarrollo de solos a partir de motivos", status: "ok", chapter: "solos" },
      {
        title: "Variaciones armónicas de una misma frase",
        status: "partial",
        chapter: "cadences",
        where: "Rearmonizar frases diseñadas",
      },
      {
        title: "Aplicaciones en blues, rock, jazz, funk, soul y otros estilos",
        status: "partial",
        chapter: "styles",
      },
      {
        title: "Experimentación con restricciones",
        status: "partial",
        where: "Playground · generadores, región y cuerdas",
      },
    ],
  },
];
export const chapterOrder = curriculum.flatMap((l) => l.chapters);
export const statusLabels: Record<TopicStatus, string> = {
  ok: "disponible",
  partial: "parcial",
  pending: "pendiente",
};
