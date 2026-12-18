// Course structure shared by the course home (temario) and the lesson view.
// It only describes what exists; progress is practice declared by the learner, not an evaluation.
import { advancedCatalog } from "./advanced-catalog";
import { moreUnits } from "./units";
import { curriculum, chapterLabels, chapterOrder } from "./curriculum";
import { originalLevels } from "./guided-material";
import { thirds, triads } from "./pilot-guides";
import { legacyStudies } from "./legacy-studies";
import { advancedStudies } from "./advanced-studies";

export const structuredChapters = ["thirds", "triads", "sevenths"];

export function introStepsFor(chapter: string): string[] {
  if (chapter === "thirds")
    return [
      "Qué son los intervalos",
      "Escuchar la escala",
      "Armonizar por intervalos",
      "Progresiones básicas",
      "Fraseo y aplicación",
    ];
  if (chapter === "triads")
    return [
      "Qué son las tríadas",
      "Escuchar la escala",
      "Armonizar en tríadas",
      "Arpegios de tríadas",
      "Progresiones básicas",
      "Fraseo y aplicación",
    ];
  if (chapter === "sevenths")
    return [
      "Qué son las tétradas",
      "Escuchar la escala",
      "Armonizar en tétradas",
      "Arpegios de tétradas",
      "Progresiones básicas",
      "Fraseo y aplicación",
    ];
  return [];
}

export function levelsFor(chapter: string) {
  return chapter === "voice"
    ? originalLevels.filter((l) => /voice-leading|economy|bidirectional/.test(l.id))
    : chapter === "pent"
      ? originalLevels.filter((l) => /pent|transform|application|minor-context/.test(l.id))
      : originalLevels;
}

/** Example index that selects the complete study of a unit. */
export const STUDY = -1;
/** Complete study of a unit inherited from V1, if it has one. */
export function studyFor(chapter: string, unit: number) {
  if (advancedStudies[chapter]) return advancedStudies[chapter][unit];
  const units =
    chapter === "thirds"
      ? thirds
      : chapter === "triads"
        ? triads
        : chapter === "pent" || chapter === "voice"
          ? levelsFor(chapter)
          : [];
  const id = units[unit]?.id;
  return id === undefined ? undefined : legacyStudies[id];
}

/** Written unit at a position, or nothing when the position belongs to an original study. */
export function unitAt(chapter: string, unit: number) {
  if (advancedCatalog[chapter]) return advancedCatalog[chapter][unit];
  if (chapter !== "pent" && chapter !== "voice") return undefined;
  return moreUnits[chapter][unit - levelsFor(chapter).length];
}

export function unitTitlesFor(chapter: string): string[] {
  const advanced = advancedCatalog[chapter];
  if (advanced) return advanced.map((u) => u.title);
  if (chapter === "thirds") return thirds.map((g) => g.title);
  if (chapter === "triads") return triads.map((g) => g.title);
  const more = chapter === "pent" || chapter === "voice" ? moreUnits[chapter] : [];
  return [...levelsFor(chapter), ...more].map((l) => l.title);
}

/** Keys stored in the practice log: intro steps and application units. */
export const stepKey = (chapter: string, i: number) => chapter + ":step:" + i;
export const unitKey = (chapter: string, i: number) => chapter + ":" + i;

export function chapterProgress(chapter: string, done: string[]) {
  const steps = introStepsFor(chapter).length;
  const units = unitTitlesFor(chapter).length;
  let completed = 0;
  for (let i = 0; i < steps; i++) if (done.includes(stepKey(chapter, i))) completed++;
  for (let i = 0; i < units; i++) if (done.includes(unitKey(chapter, i))) completed++;
  return { completed, total: steps + units };
}

export function levelOf(chapter: string) {
  const index = curriculum.findIndex((l) => l.chapters.includes(chapter));
  return { index, level: curriculum[index] };
}

/** "Nivel 1 · Fundamentos…" → { number: "Nivel 1", name: "Fundamentos…" } */
export function splitLevelTitle(title: string) {
  const [number, ...rest] = title.split(" · ");
  return { number, name: rest.join(" · ") };
}

export function chapterNumber(chapter: string) {
  return String(chapterOrder.indexOf(chapter) + 1).padStart(2, "0");
}

export const chapterSummaries: Record<string, string> = {
  navigation: "CAGED, arpegios en una cuerda, diagonales y enlaces entre posiciones.",
  chromatic: "Notas de paso, aproximaciones, enclosures y disminuidos: qué son y dónde se colocan.",
  development: "Secuencias, enclosures y desplazamiento de acentos sobre una base.",
  colors: "Menores paralelas, frigio dominante, lidio dominante y escala alterada.",
  timing: "Anticipaciones, retardos, cadencia rota y resolución en menor.",
  harmony: "Tríadas sobre dominantes, disminuidos, sustitución tritonal, drop 2 y drop 3.",
  solos: "Desarrollo de un solo, diálogo de blues y funk y rearmonización de una melodía.",
  layers: "Qué tocar sobre un acorde: empieza con una nota, suma otra y escucha qué cambia.",
  thirds: "Distancias, terceras y sextas: el material de una segunda voz.",
  triads: "Apilar terceras, reconocer cualidades e inversiones y enlazarlas.",
  sevenths: "La cuarta voz: maj7, m7, 7 y m7♭5 como arpegios y notas guía.",
  pent: "Del patrón conocido a frases con motivo, ritmo y llegada.",
  phrasing: "Pregunta y respuesta, aproximaciones, enclosures y espacio.",
  modes: "Menor natural, armónica y melódica; color modal sin cambiar de posición.",
  voice: "Notas guía y movimientos mínimos entre acordes.",
  cadences: "I–IV–V7–I, i–V7–i, ii–V7–I y iiø–V7–i con frases graduadas.",
  original: "Dominantes secundarios, dominantes alterados y lenguaje armónico.",
  interchange: "Acordes prestados del modo paralelo: de dónde nacen, cómo se usan y qué escala tocar.",
  styles: "Blues, neo soul, rock, funk, bossa, swing, balada y fusión: vocabulario y textura.",
  repertoire: "Melodías conocidas para aplicar y rearmonizar lo aprendido.",
};

export const levelSummaries: Record<string, string> = {
  n1: "Qué nota tocar sobre un acorde, y cómo se suman las demás hasta la tétrada.",
  n2: "Encontrar cualquier estructura dentro de una región del mástil.",
  n3: "Convertir notas en frases con dirección, ritmo y llegada.",
  n4: "Elegir escalas por el acorde y oír su color característico.",
  n5: "Cómo se mueven los acordes y cómo resuelve la melodía.",
  n6: "Dominantes secundarios, sustituciones e intercambio modal.",
  n7: "Estilos y repertorio: todo junto, con intención musical.",
};

/** Goal-oriented entry points: no placement test, enter wherever you want. */
export const goals: { label: string; chapter: string }[] = [
  { label: "Empiezo desde cero", chapter: "layers" },
  { label: "Conozco las notas y no sé qué tocar", chapter: "layers" },
  { label: "Quiero entender los acordes", chapter: "triads" },
  { label: "Quiero tocar séptimas", chapter: "sevenths" },
  { label: "Ya improviso con pentatónicas", chapter: "pent" },
  { label: "Quiero frasear mejor", chapter: "phrasing" },
  { label: "Quiero usar cromatismos", chapter: "chromatic" },
  { label: "Quiero explorar modos", chapter: "modes" },
  { label: "Quiero resolver dominantes", chapter: "cadences" },
  { label: "Quiero enlazar posiciones", chapter: "navigation" },
  { label: "Quiero entender los acordes prestados", chapter: "interchange" },
  { label: "Quiero rearmonizar", chapter: "harmony" },
  { label: "Quiero construir un solo", chapter: "solos" },
  { label: "Quiero tocar blues, funk o bossa", chapter: "styles" },
];

export { chapterLabels, chapterOrder, curriculum };
