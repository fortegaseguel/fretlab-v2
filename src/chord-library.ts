import type { HarmonySpan } from "./harmonic-map";
import { inferHarmony } from "./harmonic-map";
import { newId } from "./ids";
import { voicings } from "./music";
import { scaleDegree } from "./scale-foundations";
import { tuning, type Material } from "./session";
import { degreeNames, pc, spell } from "./theory";

export type Sonority = {
  id: string;
  label: string;
  /** Scale steps stacked above each degree. */
  steps: number[];
  about: string;
};
export const sonorities: Sonority[] = [
  { id: "triad", label: "Tríadas", steps: [0, 2, 4], about: "Fundamental, tercera y quinta." },
  {
    id: "seventh",
    label: "Tétradas",
    steps: [0, 2, 4, 6],
    about: "La séptima dice qué papel cumple el acorde.",
  },
  {
    id: "shell",
    label: "Solo 1–3–7",
    steps: [0, 2, 6],
    about: "El mínimo que define el acorde. Deja dedos libres para una melodía o una tensión.",
  },
  {
    id: "ninth",
    label: "Con novena",
    steps: [0, 2, 6, 8],
    about: "La quinta deja su sitio a la novena: cuatro notas, cuatro dedos.",
  },
  {
    id: "thirteenth",
    label: "Con trecena",
    steps: [0, 2, 6, 12],
    about: "Tercera, séptima y trecena. Sobre un dominante es el sonido de big band.",
  },
  {
    id: "rootless",
    label: "Novena sin bajo",
    steps: [2, 4, 6, 8],
    about: "El bajista toca la fundamental. Lo que queda es la tétrada que nace de la tercera del acorde.",
  },
  {
    id: "add9",
    label: "Tríada con novena",
    steps: [0, 2, 4, 8],
    about: "Color abierto sin séptima, de pop y neo soul.",
  },
  { id: "sus4", label: "Suspendidos", steps: [0, 3, 4], about: "La cuarta ocupa el lugar de la tercera." },
  {
    id: "quartal",
    label: "Cuartales",
    steps: [0, 3, 6],
    about: "Cuartas apiladas. No afirman mayor ni menor, por eso sirven sobre un modo.",
  },
];
export type Disposition = { id: string; label: string; drops: number[]; about: string };
export const dispositions = (count: number): Disposition[] =>
  count === 3
    ? [
        { id: "close", label: "Cerrada", drops: [], about: "Las tres notas dentro de una octava." },
        {
          id: "open",
          label: "Abierta",
          drops: [2],
          about: "La voz del medio baja una octava: más aire entre las notas y salto de cuerda.",
        },
      ]
    : [
        { id: "drop2", label: "Drop 2", drops: [2], about: "La segunda voz desde arriba baja una octava." },
        { id: "drop3", label: "Drop 3", drops: [3], about: "La tercera voz desde arriba baja una octava." },
        {
          id: "drop24",
          label: "Drop 2 y 4",
          drops: [2, 4],
          about: "Bajan la segunda y la cuarta voz: muy abierta, buena para arpegiar.",
        },
        {
          id: "close",
          label: "Cerrada",
          drops: [],
          about: "Dentro de una octava. Muchas no caben en la mano.",
        },
      ];

const sevenths: Record<string, string> = {
  "4,7,11": "maj7",
  "3,7,10": "m7",
  "4,7,10": "7",
  "3,6,10": "m7♭5",
  "3,6,9": "°7",
  "3,7,11": "m(maj7)",
  "4,8,11": "maj7♯5",
  "4,8,10": "7♯5",
  "4,6,10": "7♭5",
};
const triads: Record<string, string> = { "4,7": "", "3,7": "m", "3,6": "dim", "4,8": "+", "4,6": "(♭5)" };
const qualityOf: Record<string, HarmonySpan["quality"]> = {
  "": "major",
  m: "minor",
  dim: "dim",
  "+": "aug",
  maj7: "maj7",
  m7: "m7",
  "7": "7",
  "m7♭5": "m7b5",
  "°7": "dim7",
  "m(maj7)": "mMaj7",
};
const sign = (n: number, natural: number) => (n < natural ? "♭" : n > natural ? "♯" : "");

export type LibraryChord = {
  degree: string;
  index: number;
  root: number;
  name: string;
  /** Intervals above the chord root, low to high. */
  intervals: number[];
  notes: string[];
  labels: string[];
  quality?: HarmonySpan["quality"];
};
/** The chords of a scale in one sonority, named by what they contain. */
export function scaleChords(root: number, scale: number[], sonority: Sonority): LibraryChord[] {
  return scale.map((offset, i) => {
    const over = (step: number) => scaleDegree(scale, i + step) - offset;
    const third = over(2),
      fifth = over(4),
      seventh = over(6);
    const base = sevenths[[third, fifth, seventh].join()] ?? "7(" + [third, fifth, seventh].join("–") + ")";
    const triad = triads[[third, fifth].join()] ?? "(" + [third, fifth].join("–") + ")";
    const extended = (n: 9 | 13) => {
      const natural = n === 9 ? 14 : 21;
      const s = sign(over(n === 9 ? 8 : 12), natural);
      if (s || !["maj7", "m7", "7"].includes(base)) return base + "(" + s + n + ")";
      return base.replace("7", String(n));
    };
    const suffix = {
      triad,
      seventh: base,
      shell: base,
      ninth: extended(9),
      rootless: extended(9),
      thirteenth: extended(13),
      add9: triad + "(add" + sign(over(8), 14) + "9)",
      sus4: "sus" + sign(over(3), 5) + "4" + (fifth === 7 ? "" : "(" + sign(fifth, 7) + "5)"),
      quartal: " cuartal",
    }[sonority.id]!;
    const name = spell(root, offset, String(i + 1));
    const natural = [0, 2, 4, 5, 7, 9, 11];
    return {
      degree: degreeNames[i],
      index: i,
      root: pc(root + offset),
      name: name + suffix,
      intervals: sonority.steps.map(over),
      notes: sonority.steps.map((s) => spell(root, scaleDegree(scale, i + s), String(i + s + 1))),
      labels: sonority.steps.map((s) => {
        const d = over(s) - natural[s % 7] - 12 * Math.floor(s / 7);
        return (d > 0 ? "♯".repeat(d) : "♭".repeat(-d)) + (s + 1);
      }),
      quality: qualityOf[sonority.id === "triad" || sonority.id === "add9" ? triad : base],
    };
  });
}

/** One way to hold a chord. Strings go from 1 (high E) to 6. */
export type Shape = {
  id: string;
  positions: { string: number; fret: number; midi: number; label: string }[];
  strings: number[];
  /** Index of the chord tone in the bass. */
  bass: number;
  min: number;
  max: number;
  span: number;
};
/** Every playable shape of a chord on three or four strings, inside the given frets. */
export function chordShapes(
  chord: Pick<LibraryChord, "root" | "intervals" | "labels">,
  drops: number[],
  min = 0,
  max = 15,
  maxSpan = 4,
): Shape[] {
  const found = new Map<string, Shape>();
  // Tensions fold into the octave so that inversions can be built.
  const tones = chord.intervals.map((n, i) => ({ n: pc(n), i })).sort((a, b) => a.n - b.n);
  tones.forEach((_, k) => {
    const stack = tones.map((_, j) => {
      const t = tones[(k + j) % tones.length];
      return { midi: chord.root + t.n + (k + j >= tones.length ? 12 : 0), tone: t.i };
    });
    const laid = stack
      .map((t, j) => ({ ...t, midi: t.midi - (drops.includes(stack.length - j) ? 12 : 0) }))
      .sort((a, b) => a.midi - b.midi);
    for (let octave = 24; octave <= 84; octave += 12)
      for (const v of voicings(
        laid.map((t) => t.midi + octave),
        min,
        max,
        { maxSpan },
      )) {
        // Higher notes on thinner strings, without wide gaps.
        if (v.some((p, j) => j && p.string >= v[j - 1].string)) continue;
        if (v[0].string - v[v.length - 1].string > v.length) continue;
        const frets = v.map((p) => p.fret);
        const pressed = frets.filter((f) => f > 0);
        // An open string far from the hand is another chord shape, not this one.
        if (frets.includes(0) && Math.max(...pressed, 0) > 4) continue;
        const id = v.map((p) => p.string + ":" + p.fret).join(" ");
        found.set(id, {
          id,
          positions: v.map((p, j) => ({
            ...p,
            midi: laid[j].midi + octave,
            label: chord.labels[laid[j].tone],
          })),
          strings: v.map((p) => p.string),
          bass: laid[0].tone,
          min: Math.min(...frets),
          max: Math.max(...frets),
          span: pressed.length ? Math.max(...pressed) - Math.min(...pressed) : 0,
        });
      }
  });
  return [...found.values()].sort((a, b) => a.min - b.min || a.span - b.span);
}
export const stringSet = (s: Pick<Shape, "strings">) => s.strings.join("–");

/** How far the hand and the voices travel between two shapes. */
export function travel(a: Shape, b: Shape) {
  const voices = a.positions.map((p, i) => (b.positions[i] ? Math.abs(b.positions[i].midi - p.midi) : 0));
  return (
    voices.reduce((s, n) => s + n, 0) +
    Math.abs(a.min - b.min) * 0.6 +
    (stringSet(a) === stringSet(b) ? 0 : 5) +
    b.span * 0.4
  );
}
/** The route through several chords with the least total movement. */
export function connect(options: Shape[][]): Shape[] {
  if (!options.length || options.some((o) => !o.length)) return [];
  let costs = options[0].map((s) => s.span * 0.4);
  const parents: number[][] = [];
  for (let i = 1; i < options.length; i++) {
    const back: number[] = [];
    costs = options[i].map((b) => {
      const all = options[i - 1].map((a, j) => costs[j] + travel(a, b));
      const k = all.indexOf(Math.min(...all));
      back.push(k);
      return all[k];
    });
    parents.unshift(back);
  }
  let k = costs.indexOf(Math.min(...costs));
  const route = [options.at(-1)![k]];
  parents.forEach((back, n) => {
    k = back[k];
    route.unshift(options[options.length - 2 - n][k]);
  });
  return route;
}

export type Texture = "block" | "arpeggio" | "both";
/** Material for the instrument that keeps the exact shapes. */
export function shapesMaterial(
  title: string,
  root: number,
  shapes: { shape: Shape; chord?: Pick<LibraryChord, "root" | "quality"> }[],
  texture: Texture = "both",
): Material {
  const bar = 1920;
  const events = shapes.flatMap(({ shape }, i) => {
    const note = (j: number, start: number, length: number, tag: string) => ({
      id: i + ":" + tag + ":" + j,
      track: "lead" as const,
      pitch: shape.positions[j].midi,
      startTick: i * bar + start,
      durationTicks: length,
      velocity: 88,
      string: 6 - shape.positions[j].string,
      fret: shape.positions[j].fret,
    });
    const all = shape.positions.map((_, j) => j);
    if (texture === "block") return all.map((j) => note(j, 0, bar, "b"));
    const up = [...all, ...all.slice(1, -1).reverse()];
    const run = (from: number, count: number) =>
      Array.from({ length: count }, (_, k) => note(up[k % up.length], from + k * 240, 240, "a" + k));
    return texture === "arpeggio" ? run(0, 8) : [...all.map((j) => note(j, 0, 960, "b")), ...run(960, 4)];
  });
  const score = {
    events,
    durationTicks: shapes.length * bar,
    tempo: [{ tick: 0, bpm: 76 }],
    beatsPerBar: 4,
  };
  const spans = shapes.map(({ chord }, i) =>
    chord?.quality
      ? {
          start: i * bar,
          end: (i + 1) * bar,
          root: chord.root,
          quality: chord.quality,
          origin: "pedagogical" as const,
        }
      : null,
  );
  const frets = shapes.flatMap((s) => [s.shape.min, s.shape.max]);
  return {
    id: newId(),
    title,
    source: "playground",
    score,
    harmony: spans.every((s) => s) ? (spans as HarmonySpan[]) : inferHarmony(score),
    tuning: [...tuning],
    root,
    min: Math.max(0, Math.min(...frets) - 1),
    max: Math.min(24, Math.max(...frets, 4) + 1),
  };
}

const cagedMajor: Record<string, { root: number; frets: (number | null)[] }> = {
  C: { root: 0, frets: [null, 3, 2, 0, 1, 0] },
  A: { root: 9, frets: [null, 0, 2, 2, 2, 0] },
  G: { root: 7, frets: [3, 2, 0, 0, 0, 3] },
  E: { root: 4, frets: [0, 2, 2, 1, 0, 0] },
  D: { root: 2, frets: [null, null, 0, 2, 3, 2] },
};
export const cagedNames = ["C", "A", "G", "E", "D"];
/** One of the five shapes for any triad: the third and the fifth move with the quality. */
export function cagedShape(name: string, root: number, triad: number[], octave = 0) {
  const { root: own, frets } = cagedMajor[name];
  const shift = pc(root - own) + octave;
  return frets.flatMap((f, i) => {
    if (f === null) return [];
    const tone = pc(tuning[i] + f - own);
    const moved = tone === 4 ? triad[1] - 4 : tone === 7 ? triad[2] - 7 : 0;
    const fret = f + shift + moved;
    return fret < 0 || fret > 24
      ? []
      : [{ string: 6 - i, fret, midi: tuning[i] + fret, tone: tone === 4 ? 1 : tone === 7 ? 2 : 0 }];
  });
}
/** The shape that a small triad belongs to: the one that shares more of its notes. */
export function cagedOf(shape: Shape, root: number, triad: number[]) {
  const center = (shape.min + shape.max) / 2;
  return cagedNames
    .flatMap((name) =>
      [-12, 0, 12].map((octave) => {
        const full = cagedShape(name, root, triad, octave);
        const shared = shape.positions.filter((p) =>
          full.some((q) => q.string === p.string && q.fret === p.fret),
        ).length;
        const frets = full.map((p) => p.fret);
        const middle = (Math.min(...frets) + Math.max(...frets)) / 2;
        return { name, score: full.length ? shared * 4 - Math.abs(middle - center) : -Infinity };
      }),
    )
    .sort((a, b) => b.score - a.score)[0].name;
}
