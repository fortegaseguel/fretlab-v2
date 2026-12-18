import type { Example, Attack } from "./guided-material";
import { collections, pc, spell } from "./theory";
import { formulas, chordName, type HarmonySpan } from "./harmonic-map";
export const scaleOptions = collections.flatMap((c) =>
  c.modes.map((name, i) => ({
    id: c.name + ":" + i,
    name,
    family: c.name,
    degree: i + 1,
    notes: c.notes.map((_, j) => pc(c.notes[(i + j) % 7] - c.notes[i])),
  })),
);
export type FoundationKind = "scale" | "intervals" | "triads" | "sevenths" | "arpeggios";
export function scaleDegree(scale: number[], i: number) {
  return scale[((i % scale.length) + scale.length) % scale.length] + 12 * Math.floor(i / scale.length);
}
export function buildDegrees(root: number, scale: number[], count = 3, interval = 3) {
  return scale.map((_, i) => {
    const offsets = count === 2 ? [0, interval - 1] : Array.from({ length: count }, (_, j) => j * 2);
    const intervals = offsets.map((d) => scaleDegree(scale, i + d) - scaleDegree(scale, i));
    const tonic = pc(root + scale[i]);
    const quality = (Object.keys(formulas) as HarmonySpan["quality"][]).find(
      (q) => formulas[q].length === intervals.length && formulas[q].every((n, j) => n === intervals[j]),
    );
    const symbol = quality
      ? chordName({ root: tonic, quality, start: 0, end: 480, origin: "pedagogical" })
      : count === 2
        ? interval + "ª · " + intervals[1] + " st"
        : spell(root, scale[i], String(i + 1)) + " (" + intervals.join("–") + ")";
    return {
      degree: i + 1,
      root: tonic,
      intervals,
      quality,
      symbol,
      notes: offsets.map((d) => spell(root, scaleDegree(scale, i + d), String(i + d + 1))),
    };
  });
}
export function foundationExample(
  root: number,
  scale: number[],
  kind: FoundationKind,
  interval = 3,
  voices = 4,
  degree?: number,
): Example {
  const base = 48 + root,
    attacks: Attack[] = [],
    chords: HarmonySpan[] = [];
  const add = (notes: number[], beat: number, duration: number) => attacks.push({ notes, beat, duration });
  if (kind === "scale") {
    const seq = [...scale, 12, ...scale.slice(1).reverse(), 0];
    for (let cycle = 0; cycle < 2; cycle++) seq.forEach((n, i) => add([base + n], cycle * 8 + i * 0.5, 0.45));
    return {
      title: "Escala · ascenso y descenso",
      intention: "Escucha la colección completa sin acordes añadidos. Identifica su centro y sus distancias.",
      attacks,
      chords,
      root,
      meter: 4,
      beats: 16,
    };
  }
  const count = kind === "intervals" ? 2 : kind === "triads" ? 3 : kind === "sevenths" ? 4 : voices;
  const ds = buildDegrees(root, scale, count, interval);
  const indices = degree === undefined ? [0, 1, 2, 3, 4, 5, 6, 0] : Array(4).fill(degree);
  indices.forEach((d, i) => {
    const row = ds[d],
      start = i * 4,
      notes = row.intervals.map((n) => base + scale[d] + n);
    if (kind === "arpeggios") {
      const seq = [...notes, ...notes.slice(1, -1).reverse()];
      seq.forEach((n, j) => add([n], start + j * 0.5, 0.46));
    } else {
      add(notes, start, 1.75);
      add(notes, start + 2, 1.75);
    }
    if (row.quality)
      chords.push({
        root: row.root,
        quality: row.quality,
        start: start * 480,
        end: (start + 4) * 480,
        origin: "pedagogical",
      });
  });
  return {
    title:
      kind === "intervals"
        ? "Escala en intervalos"
        : kind === "triads"
          ? "Escala armonizada en tríadas"
          : kind === "sevenths"
            ? "Escala armonizada en tétradas"
            : "Arpegios por grado",
    intention:
      "Cada estructura se obtiene de la misma escala. Compara su sonido y su posición antes de avanzar.",
    attacks,
    chords,
    root,
    meter: 4,
    beats: indices.length * 4,
  };
}
