import { noteName } from "../music";
export const pc = (n: number) => ((n % 12) + 12) % 12;
export const note = (n: number) => noteName(pc(n));
export const intervalLabel = (n: number) =>
  ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "♭7", "7"][pc(n)];
