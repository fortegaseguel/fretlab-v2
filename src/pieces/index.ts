import type { Example } from "../guided-material";
import { compositions } from "./build";
import { foundations } from "./foundations";
import { harmonyPieces } from "./harmony";
import { language } from "./language";
import { stagePieces } from "./repertoire";
import { mapsPieces } from "../units/maps";
import { outsidePieces } from "../units/outside";
import { bluesPieces } from "../units/blues";
import { circlePieces } from "../units/circle";
import { minorModePieces } from "../units/minor-modes";
import type { Pieces } from "./build";
import { spiralPieces } from "./spiral";

const all: Pieces = { ...foundations, ...language, ...harmonyPieces, ...stagePieces, ...spiralPieces };
for (const added of [mapsPieces, outsidePieces, bluesPieces, circlePieces, minorModePieces])
  for (const [chapter, list] of Object.entries(added)) all[chapter] = { ...all[chapter], ...list };

/**
 * The piece that closes a lesson, for the lessons that had no complete study. By chapter and by
 * position of the lesson.
 */
export const pieces: Record<string, Record<number, Example> | undefined> = compositions(all);
