import { voicings, fingerPhrase, handSpan, type FingeringOptions } from "./music";
import { formulas, type HarmonySpan } from "./harmonic-map";
import { randomSource } from "./generator";
import type { Interval } from "./lesson-variants";
const pc = (n: number) => ((n % 12) + 12) % 12;
type ChordSpec = [number, HarmonySpan["quality"]];
export const studyProgressions: Record<string, ChordSpec[]> = {
  soul: [
    [0, "maj7"],
    [9, "m7"],
    [2, "m7"],
    [7, "7"],
  ],
  cadence: [
    [0, "major"],
    [5, "major"],
    [7, "7"],
    [0, "major"],
  ],
  jazz: [
    [2, "m7"],
    [7, "7"],
    [0, "maj7"],
    [0, "maj7"],
  ],
  minor: [
    [0, "m7"],
    [5, "minor"],
    [7, "7"],
    [0, "minor"],
  ],
};
export function studyMap(name: string, root: number, length: number, step: number): HarmonySpan[] {
  const specs = studyProgressions[name] ?? studyProgressions.soul;
  const bars = Math.ceil((length * step) / 1920);
  return Array.from({ length: bars }, (_, i) => {
    const [offset, quality] = specs[i % specs.length];
    return {
      start: i * 1920,
      end: Math.min((i + 1) * 1920, length * step),
      root: pc(root + offset),
      quality,
      origin: "pedagogical",
    };
  });
}
export function contextualIntervals(o: {
  map: HarmonySpan[];
  root: number;
  length: number;
  step: number;
  allowed: Interval[];
  min: number;
  max: number;
  policy: FingeringOptions;
  direction: "above" | "below";
  seed: number;
  minor?: boolean;
}) {
  const rng = randomSource(o.seed),
    scale = o.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11],
    degrees = [...new Set(o.allowed)];
  if (!degrees.length || o.length < degrees.length)
    throw new Error("La frase debe tener al menos un ataque por intervalo seleccionado.");
  const layers = Array.from({ length: o.length }, (_, i) => {
    const chord = o.map.find((h) => h.start <= i * o.step && h.end > i * o.step)!;
    const tones = formulas[chord.quality].map((n) => pc(chord.root + n));
    const pool: { notes: number[]; degree: Interval; cost: number }[] = [];
    // Diatonic interval names use the seven-note tonal collection; chord tones outside it may serve as target notes only.
    for (let n = 40; n <= 88; n++) {
      if (!scale.includes(pc(n - o.root))) continue;
      for (const d of degrees) {
        const idx = scale.indexOf(pc(n - o.root)),
          base = n - pc(n - o.root);
        const shift = o.direction === "above" ? d - 1 : 1 - d;
        const k = idx + shift;
        const h = base + Math.floor(k / 7) * 12 + scale[((k % 7) + 7) % 7];
        const notes = d === 1 ? [n] : [n, h];
        const v = voicings(notes, o.min, o.max, o.policy);
        if (!v.length) continue;
        const hits = notes.filter((p) => tones.includes(pc(p))).length;
        const strong = (i * o.step) % 1920 === 0 || i === o.length - 1;
        if (strong && hits === 0) continue;
        if (i === o.length - 1 && !tones.includes(pc(n))) continue;
        pool.push({
          notes,
          degree: d,
          cost:
            handSpan(v[0]) * 4 +
            (notes.length - hits) * (strong ? 7 : 2) +
            (i === o.length - 1 && !tones.includes(pc(n)) ? 8 : 0),
        });
      }
    }
    return pool;
  });
  if (layers.some((l) => !l.length))
    throw new Error("No hay ataques posibles sobre todos los acordes con estas restricciones.");
  // Choose a coverage assignment first, using backtracking across feasible attack positions.
  const assignment = new Map<number, Interval>();
  function cover(k: number): boolean {
    if (k === degrees.length) return true;
    const d = degrees[k];
    const slots = layers
      .map((l, i) => ({ i, ok: l.some((p) => p.degree === d), r: rng() }))
      .filter((x) => x.ok && !assignment.has(x.i))
      .sort((a, b) => a.r - b.r);
    for (const { i } of slots) {
      assignment.set(i, d);
      if (cover(k + 1)) return true;
      assignment.delete(i);
    }
    return false;
  }
  if (!cover(0)) throw new Error("No se pueden incluir todos los intervalos sobre esta progresión y región.");
  const notes: number[][] = [],
    used: Interval[] = [];
  for (let i = 0; i < layers.length; i++) {
    const pool = layers[i].filter((p) => !assignment.has(i) || p.degree === assignment.get(i));
    const prev = notes.at(-1),
      motif = notes[i % 4];
    const ranked = pool
      .map((p) => ({
        p,
        c:
          p.cost +
          (prev ? Math.abs(p.notes[0] - prev[0]) * 0.9 : Math.abs(p.notes[0] - 55) * 0.2) +
          (motif && i >= 4 ? Math.abs(p.notes[0] - motif[0]) * 0.3 : 0) +
          rng() * 4,
      }))
      .sort((a, b) => a.c - b.c);
    const p = ranked[Math.floor(rng() * Math.min(3, ranked.length))].p;
    notes.push(p.notes);
    used.push(p.degree);
  }
  if (fingerPhrase(notes, o.min, o.max, o.policy).length !== notes.length)
    throw new Error("No se encontró digitación completa.");
  return { notes, degrees: used, seed: o.seed };
}
