import { lessonAt, lessons as courseLessons } from "./pedagogy/lessons";
import { chapterLabels, chapterOrder, introStepsFor, unitAt, unitTitlesFor } from "./course";
import { difficulty, levelName } from "./difficulty";
import type { Concept } from "./concepts";

// Lessons where something of Consulta is put to work: a scale, a borrowed chord, a map, a concept.
// The search reads each lesson's title and theory, without accents or capitals.

export type FoundLesson = {
  chapter: string;
  unit: number;
  title: string;
  chapterLabel: string;
  level: string;
};
const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
type Entry = { chapter: string; unit: number; title: string; head: string; body: string };
let index: Entry[] | null = null;
function lessons() {
  index ??= chapterOrder.flatMap((chapter) =>
    unitTitlesFor(chapter).map((title, unit) => {
      const u = unitAt(chapter, unit) as { title?: string; theory?: string } | undefined;
      return {
        chapter,
        unit,
        title,
        head: plain(title + " " + (u?.title ?? "")),
        body: plain(u?.theory ?? ""),
      };
    }),
  );
  return index;
}
/**
 * The lessons that best apply `pattern`, easiest first among the most fitting: a match in the title
 * counts more than one in the text. `pattern` is written without accents.
 */
export function lessonsAbout(pattern: RegExp, limit = 4): FoundLesson[] {
  const flags = pattern.flags.includes("i") ? pattern.flags : pattern.flags + "i";
  const re = new RegExp(pattern.source, flags.replace("g", ""));
  const opens = new RegExp("^(?:" + pattern.source + ")", flags.replace("g", ""));
  return lessons()
    .map((l) => ({
      l,
      score:
        (opens.test(
          l.title
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase(),
        )
          ? 2
          : 0) +
        (re.test(l.head) ? 3 : 0) +
        (re.test(l.body) ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort(
      (a, b) => b.score - a.score || difficulty(a.l.chapter) - difficulty(b.l.chapter) || a.l.unit - b.l.unit,
    )
    .slice(0, limit)
    .map(({ l }) => ({
      chapter: l.chapter,
      unit: l.unit,
      title: l.title,
      chapterLabel: chapterLabels[l.chapter],
      level: levelName(l.chapter),
    }));
}

/** What to look for in the lessons, for each scale of Consulta, by its name. */
const scaleWords: Record<string, string> = {
  Jónico: "jonic[oa](?! aumentad)|escala mayor",
  Eólico: "eolic|menor natural",
  "Menor armónica": "menor armonica",
  "Menor melódica": "menor melodica",
  Alterada: "alterad|superlocri",
  "Frigio dominante": "frigio dominante|frigio mayor",
  "Lidio dominante": "lidio dominante|lidio b7|lidio ♭7",
  "Pentatónica menor": "pentatonica menor|pentatonica de [a-g]\\S* menor",
  "Pentatónica mayor": "pentatonica mayor",
  "Blues menor": "escala de blues|quinta disminuida|blue note",
  "Blues mayor": "blues mayor|blue note",
  // The names of the Playground.
  Mayor: "escala mayor|jonic[oa](?! aumentad)",
  Menor: "menor natural|eolic",
  Dórica: "doric",
  Mixolidia: "mixolidi",
};
export function scaleLessons(name: string, limit = 4) {
  // A plain mode leaves out its altered relatives: «lidio» is not «lidio ♯2» nor «ultralocrio».
  const plainMode = !/[♯♭♮#]| /.test(name);
  const words =
    scaleWords[name] ??
    "\\b" +
      plain(name)
        .replace(/[oa]$/, "")
        .replace(/[♯♭♮#]/g, "\\S?") +
      (plainMode ? "[oa]\\b(?! [♯♭♮]| aumentad| dominante)" : "");
  return lessonsAbout(new RegExp(words), limit);
}
/** What each harmonic map is about, in the words of the lessons. */
export const mapWords: Record<string, RegExp> = {
  inside: /dentro de acordes|sin (la )?fundamental|estructuras? superior/,
  scales: /que escala|escala sobre|acorde.{0,20}escala/,
  ways: /caminos? a casa|sustituto tritonal|puerta de atras|cuarto menor/,
  circle: /circulo|ciclo de quintas|dominantes en cadena/,
  modes: /modos paralelos|prestad|intercambio/,
};
export const borrowWords = /prestad|intercambio modal|menor paralela|♭vi|♭vii|bvi|bvii/;

/** Prepares the course to open on that lesson; then the course is shown. */
export function prepareLesson(
  chapter: string,
  title: string,
  unit = Math.max(0, unitTitlesFor(chapter).indexOf(title)),
) {
  localStorage.removeItem("fretlab.atlas.chapter");
  localStorage.setItem(
    "fretlab.pref.guided.resume",
    JSON.stringify({
      lesson: lessonAt(chapter, unit)?.id,
      chapter,
      title,
      intro: introStepsFor(chapter).length,
      unit,
    }),
  );
  localStorage.setItem("fretlab.pref.guided.view", JSON.stringify("lesson"));
}
/** The same, from the lesson's id in the course. */
export function prepareLessonById(id: string) {
  const l = courseLessons[id];
  if (!l) return;
  if (!("step" in l.at)) return prepareLesson(l.at.chapter, "", l.at.unit);
  localStorage.removeItem("fretlab.atlas.chapter");
  localStorage.setItem(
    "fretlab.pref.guided.resume",
    JSON.stringify({ lesson: id, chapter: l.at.chapter, title: "", intro: l.at.step, unit: 0 }),
  );
  localStorage.setItem("fretlab.pref.guided.view", JSON.stringify("lesson"));
}
export function openLessonById(id: string) {
  prepareLessonById(id);
  window.dispatchEvent(new Event(OPEN_LESSON));
}

/** Opens a lesson from anywhere: Consulta, a lesson, the Playground or the bell. */
export const OPEN_LESSON = "fretlab:open-lesson";
export function openLesson(chapter: string, title: string, unit?: number) {
  prepareLesson(chapter, title, unit);
  window.dispatchEvent(new Event(OPEN_LESSON));
}

/** The lessons where a concept of Consulta is at work, found with the words that name it. */
export const conceptLessons = (c: Concept, limit = 4) =>
  lessonsAbout(new RegExp(plain(c.match.source), "i"), limit);

/** What each workshop of the Playground trains, in the words of the lessons. */
export const toolWords: Record<string, RegExp> = {
  arrange: /armonizaciones de una melodia|melodia y (su )?armonia|armonizar una melodia/,
  expression: /articulac|vibrato|ligad|dinamica|bend/,
  foundations: /tetradas de la escala|triadas de la escala|escala armonizada|diatonic/,
  exercises: /secuencia|patron|variante|motivo/,
  chords: /tetradas y notas guia|triadas? (mayor|menor)|construir/,
  progressions: /progresion|ii.v.i|cadencia/,
  library: /drop|voicing|inversion/,
  caged: /caged|inversion/,
  position: /arpegio|en posicion|drop/,
  frets: /intervalo|terceras|sextas|octava/,
};
/** Lessons for what the Playground has open: the scale for the scale workshops, the workshop otherwise. */
export function toolLessons(tool: string, scale: string, limit = 4) {
  if (tool === "scales" || tool === "combine") return scaleLessons(scale, limit);
  return toolWords[tool] ? lessonsAbout(toolWords[tool], limit) : [];
}
