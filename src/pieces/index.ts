import type { Example } from "../guided-material";
import { compositions } from "./build";
import { foundations } from "./foundations";
import { harmonyPieces } from "./harmony";
import { language } from "./language";
import { stagePieces } from "./repertoire";

/**
 * The piece that closes a lesson, for the lessons that had no complete study. By chapter and by
 * position of the lesson.
 */
export const pieces: Record<string, Record<number, Example> | undefined> = compositions({
  ...foundations,
  ...language,
  ...harmonyPieces,
  ...stagePieces,
});
