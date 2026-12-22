import { pc } from "./theory";

export const intervalNames = [
  "unísono",
  "segunda menor",
  "segunda mayor",
  "tercera menor",
  "tercera mayor",
  "cuarta justa",
  "tritono",
  "quinta justa",
  "sexta menor",
  "sexta mayor",
  "séptima menor",
  "séptima mayor",
  "octava",
];
export const intervalShort = ["1", "♭2", "2", "♭3", "3", "4", "♭5", "5", "♭6", "6", "♭7", "7", "8"];

/**
 * Frets to move for an interval when the note above is on another string. Strings are counted as in
 * the tuning, from the lowest (0). Between the third and the second string (G and B) the open strings
 * are a major third apart, not a fourth, so the drawing moves one fret.
 */
export function fretShift(semitones: number, from: number, to: number, tuning: number[]) {
  return semitones - (tuning[to] - tuning[from]);
}
export type Place = { string: number; fret: number; shift: number; rule: string };
/** Where an interval above a note falls on its own string and on the strings above it. */
export function intervalPlaces(
  string: number,
  fret: number,
  semitones: number,
  tuning: number[],
  last = 24,
): Place[] {
  const places: Place[] = [];
  for (let to = string; to < tuning.length; to++) {
    const shift = fretShift(semitones, string, to, tuning);
    const target = fret + shift;
    if (target < 0 || target > last) continue;
    const crossesGB = tuning.slice(string, to + 1).some((n, i, all) => i > 0 && n - all[i - 1] === 4);
    places.push({
      string: to,
      fret: target,
      shift,
      rule:
        to === string
          ? "En la misma cuerda: " + semitones + (semitones === 1 ? " traste" : " trastes")
          : (shift === 0 ? "El mismo traste" : shift > 0 ? shift + " más" : -shift + " menos") +
            (crossesGB ? ", y uno más por cruzar de la 3.ª a la 2.ª" : ""),
    });
  }
  return places;
}
/** A question of the quick challenge: from this note, this interval on that string. */
export type Challenge = { string: number; fret: number; semitones: number; to: number };
export function challenge(
  seed: number,
  tuning: number[],
  min: number,
  max: number,
  intervals: number[],
): Challenge {
  // A small, repeatable generator: the same seed asks the same question.
  let s = seed * 9301 + 49297;
  const next = (n: number) => {
    s = (s * 9301 + 49297) % 233280;
    return Math.floor((s / 233280) * n);
  };
  for (let tries = 0; tries < 50; tries++) {
    const string = next(tuning.length - 1);
    const fret = min + next(Math.max(1, max - min + 1));
    const semitones = intervals[next(intervals.length)];
    const to = string + 1 + next(Math.min(2, tuning.length - 1 - string));
    const target = fret + fretShift(semitones, string, to, tuning);
    if (target >= Math.max(0, min - 2) && target <= max + 2) return { string, fret, semitones, to };
  }
  return { string: 0, fret: Math.max(min, 3), semitones: 7, to: 1 };
}
export const answerOf = (c: Challenge, tuning: number[]) => ({
  string: c.to,
  fret: c.fret + fretShift(c.semitones, c.string, c.to, tuning),
});
