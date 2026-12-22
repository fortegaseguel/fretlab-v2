import type { Example } from "../guided-material";
import { compositions } from "./build";
import { foundations } from "./foundations";
import { harmonyPieces } from "./harmony";
import { language } from "./language";
import { stagePieces } from "./repertoire";
import { mapsPieces } from "../units/maps";
import type { Pieces } from "./build";

const all: Pieces = { ...foundations, ...language, ...harmonyPieces, ...stagePieces };
for (const [chapter, list] of Object.entries(mapsPieces)) all[chapter] = { ...all[chapter], ...list };

/**
 * The piece that closes a lesson, for the lessons that had no complete study. By chapter and by
 * position of the lesson.
 */
export const pieces: Record<string, Record<number, Example> | undefined> = compositions(all);
