import { lessonList, lessonAt } from "./pedagogy/lessons";
import { blockOf, chapterOfLesson, coursePosition } from "./pedagogy/sequence";

// How far into the course something is taught: the position of its lesson in the sequence. Material
// addressed by its content module (Consulta, the Playground, the news) is placed by its lessons.
function lessonFor(chapter?: string, unit?: number) {
  if (!chapter) return undefined;
  if (unit !== undefined) return lessonAt(chapter, unit);
  return lessonList
    .filter((l) => l.at.chapter === chapter)
    .sort((a, b) => coursePosition(a.id) - coursePosition(b.id))[0];
}
/** Easier first: the place in the course of the lesson, or of the first lesson of the module. */
export const difficulty = (chapter?: string, unit?: number) => {
  const l = lessonFor(chapter, unit);
  return l ? coursePosition(l.id) : 10_000;
};
/** «Bloque 2» for material taught in the second block; nothing when it is not in the course. */
export const levelName = (chapter?: string, unit?: number) => {
  const l = lessonFor(chapter, unit);
  const c = l && chapterOfLesson(l.id);
  if (!c) return "";
  return c.block === 0 ? "Capítulo 0" : "Bloque " + c.block + " · " + blockOf(c.block).title;
};
