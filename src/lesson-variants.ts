import { harmony } from "./music";
export type Interval = 1 | 3 | 4 | 5 | 6 | 8;
export const intervals: Interval[] = [1, 3, 4, 5, 6, 8];
export const intervalNames: Record<Interval, string> = {
  1: "Solo melodía",
  3: "Tercera",
  4: "Cuarta",
  5: "Quinta",
  6: "Sexta",
  8: "Octava",
};
export function harmonize(
  notes: number[][],
  pattern: Interval[],
  voice: string = "both",
  direction: "above" | "below" = "above",
) {
  if (!pattern.length) throw new Error("Selecciona al menos un intervalo.");
  return notes.map(([n], i) => {
    const d = pattern[i % pattern.length];
    if (d === 1 || voice === "melody") return [n];
    const h = direction === "above" ? harmony(n, d) : harmony(n, 9 - d) - 12;
    return voice === "harmony" ? [h] : [n, h];
  });
}
export type TriadQuality = "major" | "minor" | "dim" | "aug";
export const triadIntervals: Record<TriadQuality, number[]> = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
};
export function triad(root: number, quality: TriadQuality, inversion: number) {
  const notes = triadIntervals[quality].map((n) => root + n);
  for (let i = 0; i < inversion; i++) notes.push(notes.shift()! + 12);
  return notes;
}
export function triadSequence(notes: number[][], quality: TriadQuality | "original", pattern: number[]) {
  if (quality === "original" && !pattern.length) return notes;
  return notes.map((ns, i) => {
    const q = quality === "original" ? (ns.map((n) => n % 12).includes(3) ? "minor" : "major") : quality;
    return triad(
      48 + (Math.min(...ns) >= 60 ? 12 : 0),
      q,
      pattern.length ? pattern[i % pattern.length] : i % 3,
    );
  });
}
export function voiceSequence(notes: number[][], mode: "original" | "root" | "upper" | "bass" | "common") {
  if (mode === "original") return notes;
  if (mode === "upper") return notes.map((n) => [Math.max(...n)]);
  if (mode === "bass") return notes.map((n) => [Math.min(...n)]);
  const roots = notes.map((ns) => {
    const pcs = ns.map((n) => n % 12);
    return (
      pcs.find(
        (p) => pcs.includes((p + 7) % 12) && (pcs.includes((p + 4) % 12) || pcs.includes((p + 3) % 12)),
      ) ?? pcs[0]
    );
  });
  const options = roots.map((p, i) => {
    const quality = notes[i].some((n) => n % 12 === (p + 3) % 12) ? "minor" : "major";
    return [0, 1, 2]
      .flatMap((inv) => [36, 48, 60].map((o) => triad(o + p, quality, inv)))
      .filter((v) => v[0] >= 43 && v[2] <= 72);
  });
  if (mode === "root")
    return roots.map((p, i) =>
      triad(48 + p, notes[i].some((n) => n % 12 === (p + 3) % 12) ? "minor" : "major", 0),
    );
  let costs = options[0].map((v) => Math.abs(v[0] - notes[0][0]));
  const parents: number[][] = [[]];
  for (let i = 1; i < options.length; i++) {
    const prev = costs;
    const links: number[] = [];
    costs = options[i].map((v) => {
      let best = Infinity,
        k = 0;
      options[i - 1].forEach((a, j) => {
        const c = prev[j] + v.reduce((s, n, t) => s + Math.abs(n - a[t]), 0);
        if (c < best) {
          best = c;
          k = j;
        }
      });
      links.push(k);
      return best;
    });
    parents.push(links);
  }
  let k = costs.indexOf(Math.min(...costs));
  const result: number[][] = [];
  for (let i = options.length - 1; i >= 0; i--) {
    result.unshift(options[i][k]);
    k = parents[i][k];
  }
  return result;
}
export function pentSequence(
  notes: number[][],
  mode: "original" | "groups" | "answer" | "resolve",
  ending: number,
) {
  const n = notes.map((x) => x[0]);
  if (mode === "original") return notes;
  if (mode === "groups") return n.slice(0, -2).flatMap((_, i) => n.slice(i, i + 3).map((x) => [x]));
  if (mode === "answer") return [...n.slice(0, 4), ...n.slice(0, 3).reverse(), ending].map((x) => [x]);
  return [...n.slice(0, -1), ending].map((x) => [x]);
}
export function voiceDistance(notes: number[][]) {
  return notes
    .slice(1)
    .reduce(
      (s, v, i) =>
        s + v.reduce((sum, n, j) => sum + (notes[i][j] === undefined ? 0 : Math.abs(n - notes[i][j])), 0),
      0,
    );
}
