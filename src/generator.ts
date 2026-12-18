import { harmony, voicings, fingerPhrase, handSpan, type FingeringOptions } from "./music";
import type { Interval } from "./lesson-variants";
export interface GeneratorOptions {
  root: number;
  min: number;
  max: number;
  allowed: Interval[];
  length: number;
  direction: "above" | "below" | "mixed";
  policy: FingeringOptions;
  style: "motif" | "walk" | "free";
  seed?: number;
}
export interface GeneratedPhrase {
  notes: number[][];
  degrees: Interval[];
  seed: number;
}
export function randomSource(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function generateIntervals(o: GeneratorOptions): GeneratedPhrase {
  const seed = o.seed ?? Math.floor(Math.random() * 4294967296),
    random = randomSource(seed);
  if (!o.allowed.length) throw new Error("Selecciona al menos un intervalo.");
  const allowed = [...new Set(o.allowed)],
    pool: { n: number; degree: Interval; notes: number[]; span: number }[] = [];
  for (let n = 40; n <= 88; n++) {
    if (![0, 2, 4, 5, 7, 9, 11].includes((n - o.root + 120) % 12)) continue;
    for (const degree of allowed) {
      const dirs = o.direction === "mixed" ? ["above", "below"] : [o.direction];
      for (const dir of dirs) {
        const base = n - o.root;
        const h = dir === "above" ? harmony(base, degree) + o.root : harmony(base, 9 - degree) + o.root - 12;
        const notes = degree === 1 ? [n] : [n, h];
        const v = voicings(notes, o.min, o.max, o.policy);
        if (v.length && !pool.some((p) => p.degree === degree && p.notes.join() === notes.join()))
          pool.push({ n, degree, notes, span: handSpan(v[0]) });
      }
    }
  }
  const missing = allowed.filter((d) => !pool.some((p) => p.degree === d));
  if (missing.length)
    throw new Error(
      "No caben estos intervalos en la región y política elegidas: " +
        missing.join(", ") +
        ". Amplía la región o cambia el salto de cuerdas.",
    );
  const length = Math.max(allowed.length, Math.min(32, o.length));
  const result: typeof pool = [];
  const remaining = new Set(allowed);
  for (let i = 0; i < length; i++) {
    const prev = result.at(-1);
    const mustCover = length - i <= remaining.size;
    let choices = pool.filter((p) => !mustCover || remaining.has(p.degree));
    const target =
      i === length - 1 ? result[0]?.n : o.style === "motif" && i >= 4 ? result[i % 4]?.n : undefined;
    const scored = choices
      .map((p) => ({
        p,
        c:
          p.span * 3 +
          (prev
            ? Math.abs(p.n - prev.n) * (o.style === "walk" ? 1.6 : o.style === "motif" ? 0.8 : 0.25)
            : Math.abs(p.n - (55 + o.root)) * 0.15) +
          (target === undefined ? 0 : Math.abs(p.n - target) * 0.8) +
          (prev?.n === p.n && prev.degree === p.degree ? 5 : 0) -
          (remaining.has(p.degree) ? 3 : 0) +
          random() * 7,
      }))
      .sort((a, b) => a.c - b.c);
    const next = scored[Math.floor(random() * Math.min(5, scored.length))].p;
    result.push(next);
    remaining.delete(next.degree);
  }
  const notes = result.map((p) => p.notes);
  if (fingerPhrase(notes, o.min, o.max, o.policy).length !== notes.length)
    throw new Error("No se encontró una ruta de digitación completa.");
  return { notes, degrees: result.map((p) => p.degree), seed };
}
