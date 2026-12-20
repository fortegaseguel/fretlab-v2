import type { Example } from "../guided-material";
import { write } from "../units/build";

/** Title, feel (key, style, tempo and metre), what to look for and the music, as in the studies. */
export type Piece = [title: string, feel: string, intention: string, music: string];
/** Pieces of each chapter by the position of their lesson. */
export type Pieces = Record<string, Record<number, Piece>>;
export const compositions = (pieces: Pieces): Record<string, Record<number, Example>> =>
  Object.fromEntries(
    Object.entries(pieces).map(([chapter, list]) => [
      chapter,
      Object.fromEntries(
        Object.entries(list).map(([i, [title, feel, intention, music]]) => [
          i,
          write(feel, [title, intention, music]),
        ]),
      ),
    ]),
  );
