import { rootName, type HarmonySpan } from "./harmonic-map";
import { formation, pc } from "./theory";
export type Resolution = { from: string; to: string; fromDegree: string; toDegree: string; distance: number };
export function resolutionOptions(a: HarmonySpan, b: HarmonySpan, tonic?: number): Resolution[] {
  const from = formation(a, tonic === undefined ? undefined : rootName(a, tonic)),
    to = formation(b, tonic === undefined ? undefined : rootName(b, tonic));
  return from
    .flatMap((f) => {
      const nearest = to
        .map((t) => {
          const d = pc(b.root + t.semitones - a.root - f.semitones);
          return {
            from: f.note,
            to: t.note,
            fromDegree: f.degree,
            toDegree: t.degree,
            distance: d > 6 ? d - 12 : d,
          };
        })
        .sort((x, y) => Math.abs(x.distance) - Math.abs(y.distance));
      return nearest
        .filter((x) => Math.abs(x.distance) <= 2 || Math.abs(x.distance) === Math.abs(nearest[0].distance))
        .slice(0, 3);
    })
    .sort(
      (x, y) =>
        Number(!["3", "♭3", "7", "♭7"].includes(x.fromDegree)) -
          Number(!["3", "♭3", "7", "♭7"].includes(y.fromDegree)) ||
        Math.abs(x.distance) - Math.abs(y.distance),
    );
}
