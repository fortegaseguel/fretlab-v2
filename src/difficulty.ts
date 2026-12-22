import { chapterOrder, levelOf, splitLevelTitle } from "./course";

/** Easier first: the level of the course that teaches it, then its place in that level. */
export const difficulty = (chapter?: string) =>
  chapter && chapterOrder.includes(chapter)
    ? Math.max(0, levelOf(chapter).index) * 100 + chapterOrder.indexOf(chapter)
    : 10_000;
/** "Nivel 2" for a chapter of the second level; nothing when it is not in the course. */
export const levelName = (chapter?: string) => {
  const level = chapter ? levelOf(chapter).level : undefined;
  return level ? splitLevelTitle(level.title).number : "";
};
