// Course structure shared by the course home (temario) and the lesson view.
// It only describes what exists; progress is practice declared by the learner, not an evaluation.
import { shortTitle } from "./short-titles";
import { advancedCatalog } from "./advanced-catalog";
import { moreUnits } from "./units";
import { rewritten } from "./units/rewritten";
import { curriculum, chapterLabels, chapterOrder } from "./curriculum";
import { originalLevels, type Example } from "./guided-material";
import { pieces } from "./pieces";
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

/** Chapter that teaches each original study. Every study lives in one place only. */
function homeOf(id: string) {
  return /voice-leading|economy|bidirectional/.test(id)
    ? "voice"
    : /pent|transform|application|minor-context/.test(id)
      ? "pent"
      : "original";
}
export function levelsFor(chapter: string) {
  const own = originalLevels.filter((l) => homeOf(l.id) === chapter);
  return own.length ? own : originalLevels;
}

/** Example index that selects the complete study of a unit. */
export const STUDY = -1;
/** Complete study of a unit inherited from V1, if it has one. */
export function studyFor(chapter: string, unit: number) {
  const own = pieces[chapter]?.[unit];
  if (own) return own;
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

/**
 * What closes a lesson: its complete study or, when the lesson already works on a whole piece, that
 * piece in each of its versions.
 */
export function finalePieces(chapter: string, unit: number): { label: string; example: Example }[] {
  const study = studyFor(chapter, unit);
  if (study) return [{ label: "Pieza", example: study }];
  const whole = (unitAt(chapter, unit)?.examples ?? []).filter(
    (e) => e.beats / e.meter >= 8 && !/solo las llegadas/.test(e.title),
  );
  if (chapter === "repertoire")
    return whole.map((example, i) => ({
      label: ["Melodía", /arpegio/.test(example.title) ? "Con arpegio" : "Con acordes"][i] ?? "Otra armonía",
      example,
    }));
  // A lesson of portraits is all pieces: each example is the portrait of one colour.
  if (/^Retratos/.test(unitTitlesFor(chapter)[unit] ?? ""))
    return whole.map((example, i) => ({ label: "Retrato " + (i + 1), example }));
  return whole.slice(-1).map((example) => ({ label: "Pieza", example }));
}

/** Written unit at a position, or nothing when the position belongs to an original study. */
export function unitAt(chapter: string, unit: number) {
  if (advancedCatalog[chapter]) return advancedCatalog[chapter][unit];
  const inherited = chapter === "thirds" ? thirds : chapter === "triads" ? triads : levelsFor(chapter);
  if (unit < inherited.length) return rewritten[inherited[unit]?.id];
  return moreUnits[chapter]?.[unit - inherited.length];
}

function writtenTitles(chapter: string): string[] {
  const advanced = advancedCatalog[chapter];
  if (advanced) return advanced.map((u) => u.title);
  if (chapter === "thirds") return thirds.map((g) => g.title);
  if (chapter === "triads") return triads.map((g) => g.title);
  const more = chapter === "pent" || chapter === "voice" ? moreUnits[chapter] : [];
  return [...levelsFor(chapter), ...more].map((l) => l.title);
}
/** Titles as they are read on screen. */
export const unitTitlesFor = (chapter: string) => writtenTitles(chapter).map(shortTitle);

/** Keys stored in the practice log: intro steps and application units. */
export const stepKey = (chapter: string, i: number) => chapter + ":step:" + i;
const originalPosition = (chapter: string, i: number) =>
  originalLevels.findIndex((l) => l.id === levelsFor(chapter)[i]?.id);
// The language studies keep the numbers they had when the chapter repeated lessons of other chapters,
// so what was already practised stays practised.
export const unitKey = (chapter: string, i: number) =>
  chapter + ":" + (chapter === "original" ? originalPosition(chapter, i) : i);
/** A lesson practised in the old repeated chapter also counts in the chapter that keeps it. */
export function practised(chapter: string, i: number, done: string[]) {
  if (done.includes(unitKey(chapter, i))) return true;
  if ((chapter !== "pent" && chapter !== "voice") || i >= levelsFor(chapter).length) return false;
  return done.includes("original:" + originalPosition(chapter, i));
}

export function chapterProgress(chapter: string, done: string[]) {
  const steps = introStepsFor(chapter).length;
  const units = unitTitlesFor(chapter).length;
  let completed = 0;
  for (let i = 0; i < steps; i++) if (done.includes(stepKey(chapter, i))) completed++;
  for (let i = 0; i < units; i++) if (practised(chapter, i, done)) completed++;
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
  navigation: "El mismo acorde en todo el mástil, y los caminos para ir de un sitio a otro.",
  chromatic: "Las notas de fuera que hacen que las de dentro suenen mejor.",
  development: "Qué hacer con una idea pequeña para que dé para mucho.",
  colors: "Tu dominante puede brillar, apretar o flotar. Aprende a elegir.",
  timing: "Ya sabes a qué nota vas. Ahora decide cuándo llegas.",
  harmony: "Acordes ricos con formas que ya tienes en la mano.",
  solos: "De tres notas a un solo que sabe cómo empezar y cómo terminar.",
  layers: "Qué tocar sobre un acorde: empieza con una nota, suma otra y escucha qué cambia.",
  thirds: "Dos notas a la vez: la manera más sencilla de que una melodía no vaya sola.",
  triads: "Tres notas, muchos sitios del mástil y cambios que no saltan.",
  sevenths: "Una nota más y el acorde tiene intención.",
  pent: "La escala que ya te sabes, convertida en frases que se recuerdan.",
  phrasing: "Hablar con la guitarra: preguntar, callar y contestar.",
  modes: "Una nota cambia y cambia el ánimo entero. Aquí la buscas en cada modo.",
  voice: "Cómo pasa un acorde al siguiente sin que la mano viaje.",
  cadences: "Las progresiones que están debajo de casi todo lo que escuchas.",
  original: "Los estudios originales de FretLab: de la pentatónica al lenguaje del jazz, paso a paso.",
  interchange: "Acordes prestados del modo vecino: de dónde salen y qué tocar encima.",
  styles: "Blues, rock, funk, bossa, soul y más: cómo se mueve la mano en cada uno.",
  repertoire: "Canciones que ya sabes cantar, para poner en ellas todo lo aprendido.",
};

export const levelSummaries: Record<string, string> = {
  n1: "Qué nota tocar sobre un acorde, y cómo se suman las demás hasta la tétrada.",
  n2: "Encuentra cualquier acorde cerca de donde ya tienes la mano.",
  n3: "Convierte notas sueltas en frases que alguien pueda recordar.",
  n4: "Elige el color de cada acorde por cómo suena, no por la tabla.",
  n5: "Escucha adónde quieren ir los acordes y llega con ellos.",
  n6: "Acordes que sorprenden, y la manera de no perderse en ellos.",
  n7: "Todo junto, en canciones y estilos. Aquí ya hablas tú.",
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
