import type { Technique } from "./components/model";
export const melody = [52, 55, 57, 59, 60, 59, 57, 55, 52];
const scale = [0, 2, 4, 5, 7, 9, 11];
export function harmony(note: number, degree: number) {
  const octave = Math.floor(note / 12);
  const index = scale.indexOf(note % 12);
  if (index < 0) throw new Error("Nota fuera de Do mayor");
  const next = index + degree - 1;
  return (octave + Math.floor(next / 7)) * 12 + scale[next % 7];
}
export function noteName(n: number) {
  return ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"][n % 12];
}
export function position(n: number) {
  const open = [64, 59, 55, 50, 45, 40];
  const candidates = open
    .map((o, i) => ({ string: i + 1, fret: n - o }))
    .filter((p) => p.fret >= 0 && p.fret <= 24);
  return candidates.sort((a, b) => a.fret - b.fret)[0];
}

export type Position = { string: number; fret: number };
export type FingeringOptions = {
  maxSpan?: number;
  /** Widest hand the search may open to if the compact one fails (defaults to 4: five frets). */
  maxReach?: number;
  anchor?: number;
  allowOpen?: boolean;
  stringPolicy?: "auto" | "skip" | "adjacent";
  strings?: number[];
  /** Written technique of every attack. The route has to make each one possible. */
  techniques?: (Technique | undefined)[];
  /** Requested frets. Notes outside are possible but expensive, so only what cannot fit leaves. */
  window?: [number, number];
  /** Never replace a written chord by another inversion to stay inside a narrow region. */
  keepVoicing?: boolean;
};
export function candidates(note: number, min = 0, max = 12, tuning = [64, 59, 55, 50, 45, 40]): Position[] {
  return tuning
    .map((o, i) => ({ string: i + 1, fret: note - o }))
    .filter((p) => p.fret >= min && p.fret <= max);
}
export function handSpan(v: Position[]) {
  const f = v.filter((p) => p.fret > 0).map((p) => p.fret);
  return f.length ? Math.max(...f) - Math.min(...f) : 0;
}
export function voicings(notes: number[], min = 0, max = 12, options: FingeringOptions = {}): Position[][] {
  let result: Position[][] = [[]];
  for (const note of notes)
    result = result.flatMap((v) =>
      candidates(note, min, max)
        .filter(
          (p) =>
            (options.allowOpen !== false || p.fret > 0) &&
            (!options.strings || options.strings.includes(p.string)) &&
            !v.some((q) => q.string === p.string),
        )
        .map((p) => [...v, p]),
    );
  return result
    .filter(
      (v) =>
        handSpan(v) <= (options.maxSpan ?? 3) &&
        (v.length !== 2 ||
          options.stringPolicy === undefined ||
          options.stringPolicy === "auto" ||
          (options.stringPolicy === "skip"
            ? Math.abs(v[0].string - v[1].string) > 1
            : Math.abs(v[0].string - v[1].string) === 1)),
    )
    .sort((a, b) => localCost(a, options) - localCost(b, options));
}
const links = new Set(["hammer-on", "pull-off", "slide-up", "slide-down"]);
/** Can this position hold the technique? Bends need the treble strings and some slack. */
function holds(v: Position[], t?: Technique) {
  if (!t) return true;
  if (t.bend && !v.every((p) => p.string <= 3 && p.fret >= 5)) return false;
  return !t.vibrato || v.every((p) => p.fret > 0);
}
/** Joined notes share a string. After a chord, its top voice carries the melody on. Slides travel between fretted notes. */
export function joinable(a: Position[], b: Position[], t?: Technique) {
  if (!t?.articulation || !links.has(t.articulation)) return true;
  const from = a.at(-1);
  if (!from || b.length !== 1 || from.string !== b[0].string) return false;
  const distance = b[0].fret - from.fret;
  const up = t.articulation === "hammer-on" || t.articulation === "slide-up";
  if (up ? distance <= 0 : distance >= 0) return false;
  return t.articulation.startsWith("slide") ? from.fret > 0 && b[0].fret > 0 : Math.abs(distance) <= 4;
}
function center(v: Position[]) {
  const f = v.filter((p) => p.fret > 0);
  return f.length ? f.reduce((s, p) => s + p.fret, 0) / f.length : 0;
}
function localCost(v: Position[], options: FingeringOptions) {
  const span = handSpan(v);
  const strings = v.map((p) => p.string);
  const reach = strings.length ? Math.max(...strings) - Math.min(...strings) : 0;
  // Open strings belong to the first frets. Inside a chord played higher they are a last resort.
  const open = v.filter((p) => p.fret === 0).length;
  const mixed = open && Math.max(...v.map((p) => p.fret)) > 4 ? open * 30 : 0;
  return (
    mixed +
    span * 8 +
    span * span * 5 +
    reach * 0.05 +
    Math.abs(center(v) - (options.anchor ?? 5)) * 0.16 +
    outside(v, options.window)
  );
}
/** Cost of the notes played outside the requested frets. */
export function outside(v: Position[], window?: [number, number]) {
  if (!window) return 0;
  return v.reduce((s, p) => {
    const away = Math.max(0, window[0] - p.fret, p.fret - window[1]);
    return s + (away ? 60 + away * 12 : 0);
  }, 0);
}
function anchors(v: Position[], min: number, max: number, options: FingeringOptions) {
  const frets = v.filter((p) => p.fret > 0).map((p) => p.fret);
  const low = Math.max(1, min, frets.length ? Math.max(...frets) - Math.max(3, options.maxSpan ?? 3) : 1);
  const high = Math.min(Math.max(1, max), frets.length ? Math.min(...frets) : Math.max(1, max));
  return Array.from({ length: Math.max(0, high - low + 1) }, (_, i) => low + i).sort(
    (a, b) => Math.abs(a - (options.anchor ?? 5)) - Math.abs(b - (options.anchor ?? 5)),
  );
}
export function fingerPhrase(
  notes: number[][],
  min = 0,
  max = 12,
  options: FingeringOptions = {},
): Position[][] {
  return fingerPhraseWithAnchors(notes, min, max, options).path;
}
/** Same optimal route, plus the index-finger fret (hand position) chosen for every attack. */
export function fingerPhraseWithAnchors(
  notes: number[][],
  min = 0,
  max = 12,
  options: FingeringOptions = {},
): { path: Position[][]; anchors: number[] } {
  if (!notes.length) return { path: [], anchors: [] };
  const techniques = options.techniques;
  const layers = notes.map((n, i) =>
    voicings(n, min, max, options)
      .filter((v) => holds(v, techniques?.[i]))
      .flatMap((v) => anchors(v, min, max, options).map((anchor) => ({ v, anchor }))),
  );
  if (layers.some((l) => !l.length)) return { path: [], anchors: [] };
  let costs = layers[0].map(
    (x) => localCost(x.v, options) + Math.abs(x.anchor - (options.anchor ?? 5)) * 0.25,
  );
  const parents: number[][] = [[]];
  for (let i = 1; i < layers.length; i++) {
    const prev = costs;
    const from: number[] = [];
    costs = layers[i].map((b) => {
      let best = Infinity,
        k = 0;
      layers[i - 1].forEach((a, j) => {
        if (prev[j] === Infinity || !joinable(a.v, b.v, techniques?.[i])) return;
        const shift = Math.abs(a.anchor - b.anchor);
        const finger = b.v.reduce((s, p, k) => {
          const q = a.v[k];
          return (
            s +
            (q
              ? Math.abs(p.fret - b.anchor - (q.fret - a.anchor)) * 0.24 +
                Math.abs(p.string - q.string) * 0.18
              : 0)
          );
        }, 0);
        const c = prev[j] + shift * 3 + finger + localCost(b.v, options);
        if (c < best) {
          best = c;
          k = j;
        }
      });
      from.push(k);
      return best;
    });
    parents.push(from);
  }
  const cheapest = Math.min(...costs);
  if (cheapest === Infinity) return { path: [], anchors: [] };
  let k = costs.indexOf(cheapest);
  const path: Position[][] = [];
  const chosen: number[] = [];
  for (let i = layers.length - 1; i >= 0; i--) {
    path.unshift(layers[i][k].v);
    chosen.unshift(layers[i][k].anchor);
    k = parents[i][k];
  }
  return { path, anchors: chosen };
}
export function fingeringStats(path: Position[][]) {
  return {
    maxSpan: Math.max(0, ...path.map(handSpan)),
    averageSpan: path.length ? path.reduce((s, v) => s + handSpan(v), 0) / path.length : 0,
    stringSkips: path.filter((v) => v.length === 2 && Math.abs(v[0].string - v[1].string) > 1).length,
  };
}
