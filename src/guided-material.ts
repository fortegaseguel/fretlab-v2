import { newId } from "./ids";
import type { StyleId } from "./style-backing";
import repertoire from "./pilot-repertoire.json";
import original from "./original-studies.json";
import {
  fingerPhraseWithAnchors,
  joinable,
  outside,
  voicings,
  harmony,
  type FingeringOptions,
  type Position,
} from "./music";
import { settle, widen, diagnose, revoice, FingeringError, assignFingers, positionShifts } from "./fingering";
import { type Material, tuning } from "./session";
import { type HarmonySpan, formulas } from "./harmonic-map";
import type { MusicalEvent, Technique } from "./components/model";
export type Attack = { notes: number[]; beat: number; duration: number; technique?: Technique };
/** The same phrase picked note by note. A bend becomes the note it reaches. */
export function plain(e: Example): Example {
  if (!e.attacks.some((a) => a.technique)) return e;
  return {
    ...e,
    attacks: e.attacks.map(({ technique, ...a }) => ({
      ...a,
      notes: technique?.articulation === "bend" ? a.notes.map((n) => n + (technique.bend ?? 0)) : a.notes,
    })),
  };
}
export type Example = {
  /** Keep the written length. Other short examples repeat until they fill four bars. */
  exact?: boolean;
  title: string;
  intention: string;
  attacks: Attack[];
  chords: HarmonySpan[];
  meter: number;
  root: number;
  beats: number;
  suggestedStrings?: number[];
  /** Feel the phrase was written for. */
  style?: StyleId;
  tempo?: number;
};
const pc = (n: number) => ((n % 12) + 12) % 12;
const quality: Record<string, HarmonySpan["quality"]> = {
  "": "major",
  m: "minor",
  "7": "7",
  m7: "m7",
  maj7: "maj7",
  "7alt": "7alt",
  "7♭9": "7b9",
  "m(maj7)": "mMaj7",
  m6: "m6",
  "m7♭5": "m7b5",
};
type Chord = { offset: number; kind: string; function?: string };
type Variant = { title: string; intention: string; phrase: number[][] };
type OriginalExample = {
  id: string;
  title: string;
  explanation: string;
  caution?: string;
  chords: Chord[];
  variants: Record<string, Variant>;
  variantChords?: Record<string, Chord[]>;
  comboDurations?: number[];
};
export const originalLevels = original as unknown as {
  id: string;
  title: string;
  home: number;
  objective: string;
  intro: string;
  summary: string;
  examples: OriginalExample[];
}[];
function spans(chords: Chord[], root: number, beats: number, meter = 4, durations?: number[]): HarmonySpan[] {
  let start = 0;
  return chords
    .map((c, i) => {
      const end =
        i === chords.length - 1
          ? beats * 480
          : Math.min(beats * 480, start + (durations?.[i] ?? meter) * 480);
      const result: HarmonySpan = {
        start,
        end,
        root: pc(root + c.offset),
        quality: quality[c.kind] ?? "major",
        origin: "pedagogical",
      };
      start = end;
      return result;
    })
    .filter((h) => h.end > h.start);
}
/** V1 stored some explanations as counters. Say the same as a sentence for the player. */
export function readable(text: string) {
  return text
    .replace(
      /(\d+) notas del símbolo; (\d+) guías omitidas; (\d+) comunes con partida; (\d+) con acorde anterior y (\d+) con siguiente en el recorrido\./,
      (_, tones, missing, common, before, after) => {
        const notes = (n: string) => (n === "1" ? "una nota" : n + " notas");
        const links = [
          +before && notes(before) + " con el acorde anterior",
          +after && notes(after) + " con el siguiente",
        ].filter(Boolean);
        return (
          "Este material contiene " +
          notes(tones) +
          " del acorde" +
          (+missing
            ? ", pero le falta una nota guía (la tercera o la séptima)."
            : ", incluidas sus notas guía.") +
          (+common ? " Comparte " + notes(common) + " con el material de partida." : "") +
          (links.length ? " También tiene en común " + links.join(" y ") + ". Úsalas como puente." : "")
        );
      },
    )
    .replace(
      "Hay roces potenciales con el voicing real.",
      "Escucha los roces con el acompañamiento y decide cuáles quieres sostener.",
    )
    .replace(/\s{2,}/g, " ");
}
export function originalExample(
  level: (typeof originalLevels)[number],
  ex: OriginalExample,
  key: string,
): Example {
  const v = ex.variants[key];
  const attacks = v.phrase.map(([n, beat, duration]) => ({ notes: [48 + level.home + n], beat, duration }));
  const beats = Math.max(...attacks.map((a) => a.beat + a.duration));
  return {
    title: ex.title + " · " + v.title,
    intention: v.intention,
    attacks,
    chords: spans(ex.variantChords?.[key] ?? ex.chords, level.home, beats, 4, ex.comboDurations),
    meter: 4,
    root: level.home,
    beats,
  };
}
type Tune = {
  title: string;
  meter: number;
  notes: number[];
  durations: number[];
  chords: Chord[];
  root: number;
  pickup?: number;
};
const C = { offset: 0, kind: "" },
  F = { offset: 5, kind: "" },
  G = { offset: 7, kind: "7" };
export const tunes: Tune[] = [
  {
    title: "Greensleeves · tradicional (fragmento)",
    meter: 3,
    notes: [57, 60, 62, 64, 65, 64, 62, 59, 55, 57, 59, 60, 57, 57],
    durations: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 3],
    chords: [
      { offset: 0, kind: "m" },
      { offset: 3, kind: "" },
      { offset: 10, kind: "" },
      { offset: 7, kind: "7" },
      { offset: 0, kind: "m" },
      { offset: 7, kind: "7" },
      { offset: 0, kind: "m" },
    ],
    root: 9,
    pickup: 1,
  },
  {
    title: "When the Saints Go Marching In · tradicional (tema)",
    meter: 4,
    notes: [
      60, 64, 65, 67, 60, 64, 65, 67, 60, 64, 65, 67, 64, 60, 64, 62, 64, 64, 62, 60, 60, 64, 67, 67, 65, 64,
      65, 67, 64, 60, 62, 60,
    ],
    durations: [
      1, 1, 1, 5, 1, 1, 1, 5, 1, 1, 1, 3, 2, 1, 1, 4, 1, 1, 1, 5, 1, 1, 1, 1, 1, 1, 1, 3, 1, 1, 1, 4,
    ],
    chords: [C, C, C, C, C, G, G, C, C, F, C, G, C],
    root: 0,
  },
  {
    title: "Auld Lang Syne · tradicional (fragmento)",
    meter: 4,
    notes: [55, 60, 60, 60, 64, 62, 60, 62, 64, 60, 60, 64, 67, 69, 69, 67, 64, 64, 60, 62, 60],
    durations: [1, 1.5, 0.5, 1, 1, 1.5, 0.5, 1, 1, 1.5, 0.5, 1, 1, 3, 1, 1.5, 0.5, 1, 1, 1, 3],
    chords: [C, C, G, C, F, C, G, C],
    root: 0,
    pickup: 1,
  },

  {
    title: "Amazing Grace · New Britain (fragmento tradicional)",
    meter: 3,
    notes: [55, 60, 64, 60, 64, 62, 60, 57, 55, 55, 60, 64, 60, 64, 62, 67],
    durations: [1, 2, 0.5, 0.5, 2, 1, 2, 1, 2, 1, 2, 0.5, 0.5, 2, 1, 3],
    chords: [C, C, F, C, C, G, C, C],
    root: 0,
    pickup: 1,
  },
  {
    title: "Himno a la alegría · Beethoven (tema)",
    meter: 4,
    notes: [
      64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62, 64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62,
      64, 62, 60, 60,
    ],
    durations: [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 0.5, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 0.5, 2,
    ],
    chords: [C, G, C, G, C, G, C, C],
    root: 0,
  },
  {
    title: "Frère Jacques · tradicional",
    meter: 4,
    notes: [
      60, 62, 64, 60, 60, 62, 64, 60, 64, 65, 67, 64, 65, 67, 67, 69, 67, 65, 64, 60, 67, 69, 67, 65, 64, 60,
      60, 55, 60, 60, 55, 60,
    ],
    durations: [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 0.5, 0.5, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1, 1, 2,
      1, 1, 2,
    ],
    chords: [C, C, C, C, F, F, G, C],
    root: 0,
  },
  {
    title: "Estrellita · tradicional (primera sección)",
    meter: 4,
    notes: [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60],
    durations: [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2],
    chords: [C, F, F, G],
    root: 0,
  },
  {
    title: "Jingle Bells · James Lord Pierpont (estribillo)",
    meter: 4,
    notes: [
      64, 64, 64, 64, 64, 64, 64, 67, 60, 62, 64, 65, 65, 65, 65, 65, 64, 64, 64, 64, 62, 62, 64, 62, 67,
    ],
    durations: [1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 4, 1, 1, 1, 1, 1, 1, 1, 1, 0.5, 0.5, 1, 1, 2, 2],
    chords: [C, C, C, C, F, C, G, G],
    root: 0,
  },
];
// Keep existing indices stable for saved lessons. Skip identical melodies already in V2.
const degrees = [0, 2, 4, 5, 7, 9, 11];
for (const song of repertoire) {
  const notes = song.degrees.map((d) => 60 + degrees[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7));
  if (tunes.some((t) => t.notes.join() === notes.join() && t.durations.join() === song.durations.join()))
    continue;
  const pickup = song.beats?.[0]
    ? song.meter - song.beats[0]
    : song.title.startsWith("Cumpleaños")
      ? 1
      : undefined;
  tunes.push({
    title: song.title,
    notes,
    meter: song.meter,
    durations: song.durations,
    root: 0,
    pickup,
    chords: song.bars.map((d) => (d === 4 ? G : d === 3 ? F : C)),
  });
}
export function tuneExample(t: Tune): Example {
  let beat = t.pickup ? t.meter - t.pickup : 0;
  const attacks = t.notes.map((n, i) => {
    const a = { notes: [n], beat, duration: t.durations[i] };
    beat += a.duration;
    return a;
  });
  return {
    title: t.title,
    intention:
      "Conserva la melodía reconocible y compara cómo cambia al añadir voces de apoyo. Armonía didáctica, no transcripción de un arreglo comercial.",
    attacks,
    chords: spans(t.chords, t.root, beat, t.meter),
    meter: t.meter,
    root: t.root,
    beats: beat,
  };
}
const minorQualities = new Set<HarmonySpan["quality"]>(["minor", "m7", "mMaj7", "m6"]);
/** Key collection of an example: major on its root, or natural minor when its tonic chord is minor. */
export function exampleIsMinor(e: Example) {
  const tonic = e.chords.find((h) => pc(h.root) === pc(e.root));
  return !!tonic && minorQualities.has(tonic.quality);
}
const supportCache = new Map<string, number[]>();
/**
 * Two chord tones under a melody note, in a disposition a hand can play: distinct pitch classes,
 * no seconds between neighbours, preferring the third and a compact spread. Falls back to one
 * supporting note, then to the melody alone, so the variant never asks for an impossible chord.
 */
export function chordSupport(n: number, pcs: number[]): number[] {
  const key = n + ":" + pcs.join(",");
  const hit = supportCache.get(key);
  if (hit) return hit;
  const tones = Array.from({ length: 19 }, (_, j) => n - j - 1).filter((x) => pcs.includes(pc(x)));
  const playable = (set: number[]) => voicings(set, 0, 24, { maxSpan: 3 }).length > 0;
  const third = pcs[1];
  let best: { notes: number[]; cost: number } | undefined;
  for (const a of tones)
    for (const b of tones) {
      if (b >= a || pc(a) === pc(b)) continue;
      const set = [b, a, n];
      const seconds = (n - a <= 2 ? 1 : 0) + (a - b <= 2 ? 1 : 0);
      const cost =
        (n - b) * 0.25 +
        seconds * 6 +
        (pc(a) === pc(n) || pc(b) === pc(n) ? 3 : 0) +
        (pc(a) !== third && pc(b) !== third && pc(n) !== third ? 1.5 : 0);
      if (best && cost >= best.cost) continue;
      if (playable(set)) best = { notes: [n, a, b], cost };
    }
  const result =
    best?.notes ??
    (() => {
      const one = tones.find((x) => n - x >= 3 && playable([x, n]));
      return one !== undefined ? [n, one] : [n];
    })();
  supportCache.set(key, result);
  return result;
}
export function applyVariant(e: Example, mode: string, seed = 0): Example {
  // Diatonic voices are computed against the relative major of a minor key, so A minor uses A–G naturally.
  const majorTonic = exampleIsMinor(e) ? e.root + 3 : e.root;
  const collection = [0, 2, 4, 5, 7, 9, 11].map((x) => pc(x + majorTonic));
  let random = seed >>> 0;
  const next = () => {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    return random / 4294967296;
  };
  const attacks = e.attacks.map((a, i) => {
    const n = a.notes[0];
    const chord = e.chords.find((h) => h.start <= a.beat * 480 && h.end > a.beat * 480);
    const pcs = chord ? formulas[chord.quality].map((x) => pc(x + chord.root)) : [];
    const support = (d: number) => {
      try {
        return harmony(n - majorTonic, 9 - d) + majorTonic - 12;
      } catch {
        // Melody note outside the key (e.g. the leading tone of harmonic minor): use the closest
        // interval of the requested size that belongs to the sounding chord, then to the key.
        const sizes = d === 3 ? [3, 4] : d === 4 ? [5, 6] : [8, 9];
        const fits = (set: number[]) => sizes.map((k) => n - k).find((x) => set.includes(pc(x)));
        return fits(pcs) ?? fits(collection) ?? n - sizes[0];
      }
    };
    let notes = a.notes;
    if (mode === "thirds") notes = [n, support(3)];
    if (mode === "sixths") notes = [n, support(6)];
    if (mode === "mixed") notes = [n, support([3, 4, 6][Math.floor(next() * 3)])];
    if (mode === "chord") notes = i % 2 === 0 && pcs.length ? chordSupport(n, pcs) : [n];
    if (mode === "targets" && chord && i % 2 === 0) {
      const possible = Array.from({ length: 7 }, (_, j) => n + j - 3).filter((x) => pcs.includes(pc(x)));
      if (possible.length) notes = [possible.sort((a, b) => Math.abs(a - n) - Math.abs(b - n))[0]];
    }
    return { ...a, notes };
  });
  return { ...e, title: e.title + " · " + mode, attacks };
}
export function extendExample(e: Example, bars = 4): Example {
  const minimum = e.meter * bars;
  if (e.exact || e.beats >= minimum) return e;
  const cycle = Math.max(e.meter, Math.ceil(e.beats / e.meter) * e.meter);
  const count = Math.ceil(minimum / cycle);
  return {
    ...e,
    beats: cycle * count,
    attacks: Array.from({ length: count }, (_, i) =>
      e.attacks.map((a) => ({ ...a, beat: a.beat + i * cycle })),
    ).flat(),
    chords: Array.from({ length: count }, (_, i) =>
      e.chords.map((h, j) => ({
        ...h,
        start: h.start + i * cycle * 480,
        end: (j === e.chords.length - 1 ? cycle * 480 : h.end) + i * cycle * 480,
      })),
    ).flat(),
  };
}
/**
 * Route inside the requested frets. When the phrase does not fit at any octave, the rest of the
 * neck opens only for the notes that need it, and the hand stays in the region for all the others.
 */
export function nearestRegion(
  notes: number[][],
  min: number,
  max: number,
  policy: FingeringOptions,
  register: number | "auto" = "auto",
  strict = false,
): { min: number; max: number; octave: number; path: Position[][]; anchors: number[] } | null {
  const octaves = register === "auto" ? [0, -12, 12, -24, 24] : [register];
  const unique = [...new Map(notes.map((n) => [n.join(","), n])).values()];
  // The hand rests inside the window, close to the fifth fret when the window allows it.
  const anchor = policy.anchor ?? Math.max(min, Math.min(5, max));
  const fits = (octave: number, a: number, b: number) =>
    unique.every(
      (ns) =>
        voicings(
          ns.map((n) => n + octave),
          a,
          b,
          policy,
        ).length,
    );
  const route = (octave: number, a: number, b: number, options: FingeringOptions) =>
    fingerPhraseWithAnchors(
      notes.map((ns) => ns.map((n) => n + octave)),
      a,
      b,
      options,
    );
  for (const octave of octaves) {
    if (!fits(octave, min, max)) continue;
    const { path, anchors } = route(octave, min, max, { ...policy, anchor });
    if (path.length === notes.length) return { min, max, octave, path, anchors };
  }
  if (strict) return null;
  let best: { octave: number; path: Position[][]; anchors: number[]; cost: number } | undefined;
  for (const octave of octaves) {
    if (!fits(octave, 0, 24)) continue;
    const { path, anchors } = route(octave, 0, 24, { ...policy, anchor, window: [min, max] });
    if (path.length !== notes.length) continue;
    const cost = path.reduce((s, v) => s + outside(v, [min, max]), Math.abs(octave));
    if (!best || cost < best.cost) best = { octave, path, anchors, cost };
  }
  if (!best) return null;
  const frets = best.path.flat().map((p) => p.fret);
  return {
    min: Math.min(min, ...frets),
    max: Math.max(max, ...frets),
    octave: best.octave,
    path: best.path,
    anchors: best.anchors,
  };
}
/** The requested region comes first: open the hand before leaving it. */
function locate(
  notes: number[][],
  min: number,
  max: number,
  policy: FingeringOptions,
  reach: number,
  register: number | "auto",
) {
  return (
    widen(policy, reach, (p) => nearestRegion(notes, min, max, p, register, true)) ??
    widen(policy, reach, (p) => nearestRegion(notes, min, max, p, register))
  );
}
export function realize(
  e: Example,
  min: number,
  max: number,
  policy: FingeringOptions = {},
  delta = 0,
  register: number | "auto" = "auto",
): Material {
  e = extendExample(e);
  let notes = e.attacks.map((a) => a.notes.map((n) => n + delta));
  let techniques = e.attacks.map((a) => a.technique);
  const written = techniques.some(Boolean);
  const reach = policy.maxReach ?? 4;
  const beats = e.attacks.map((a) => a.beat);
  const tonic = pc(e.root + delta);
  const asWritten = written ? { ...policy, techniques } : policy;
  let revoiced: string[] = [];
  let found = widen(asWritten, reach, (p) => nearestRegion(notes, min, max, p, register, true));
  if (!found && max - min < 12 && !policy.keepVoicing) {
    const other = settle(notes, min, max, policy, reach, register, beats, e.meter);
    const retry =
      other &&
      (widen(asWritten, reach, (p) => nearestRegion(other.sets, min, max, p, other.octave, true)) ??
        widen(asWritten, reach, (p) => nearestRegion(other.sets, min, max, p, register)));
    if (retry) {
      found = retry;
      notes = other.sets;
      revoiced = other.changes;
    }
  }
  found ??= locate(notes, min, max, asWritten, reach, register);
  const adapted = written && !found;
  if (adapted) {
    // This key has no route for every written technique. Keep the sounding notes.
    notes = plain(e).attacks.map((a) => a.notes.map((n) => n + delta));
    techniques = techniques.map((t) => (t?.bend ? { vibrato: t.vibrato } : t));
    found = locate(notes, min, max, policy, reach, register);
  }
  if (!found) {
    // Written dispositions that no hand can play: try drop voicings, keeping the melody.
    // First against any octave, then inside each single octave so all attacks share one register.
    const registers: (number | "auto")[] = register === "auto" ? ["auto", 0, -12, 12] : [register];
    for (const r of registers) {
      const alt = revoice(notes, policy, reach, r, beats, e.meter, tonic);
      if (!alt.changes.length) continue;
      const retry = locate(alt.sets, min, max, policy, reach, r);
      if (retry) {
        found = retry;
        notes = alt.sets;
        revoiced = alt.changes;
        break;
      }
    }
  }
  if (!found) throw new FingeringError(diagnose(notes, policy, reach, register, beats, e.meter, tonic));
  const solution = found.result;
  const { path, octave, anchors } = solution;
  min = solution.min;
  max = solution.max;
  const events: MusicalEvent[] = e.attacks.flatMap((a, i) => {
    const fingers = assignFingers(path[i], anchors[i]);
    const t = techniques[i];
    const possible = t && (!i || joinable(path[i - 1], path[i], t)) ? t.articulation : undefined;
    return notes[i].map((n, j) => ({
      id: i + ":" + j,
      track: "lead",
      pitch: n + octave,
      startTick: Math.round(a.beat * 480),
      durationTicks: Math.round(a.duration * 480),
      velocity: 90,
      string: 6 - path[i][j].string,
      fret: path[i][j].fret,
      finger: fingers[j].finger,
      stretch: fingers[j].stretch || undefined,
      barre: fingers[j].barre || undefined,
      position: anchors[i],
      ...(t && {
        articulation: possible,
        bendSemitones: t.bend,
        vibrato: (t.vibrato && path[i][j].fret > 0) || undefined,
        palm: t.palm,
      }),
    }));
  });
  const fingering = {
    span: found.span,
    reach,
    revoiced,
    adapted: adapted || undefined,
    shifts: positionShifts(
      anchors,
      e.attacks.map((a) => a.beat),
    ),
  };
  return {
    id: newId(),
    title: e.title,
    source: "study",
    style: e.style,
    score: {
      events,
      durationTicks: Math.round(e.beats * 480),
      tempo: [{ tick: 0, bpm: e.tempo ?? 84 }],
      beatsPerBar: e.meter,
    },
    harmony: e.chords.map((h) => ({ ...h, root: pc(h.root + delta) })),
    tuning: [...tuning],
    root: pc(e.root + delta),
    min,
    max,
    registerShift: octave,
    fingering,
  };
}

/**
 * Realize independent written voices (different rhythms allowed). Each onset is fingered with every
 * note sounding at that instant, so held notes keep a string free. A held note re-attacks only if the
 * fingering has to move it. The hand stretch widens from the requested span to 5 frets if needed.
 */
export function realizeVoiced(
  e: Example,
  voiced: VoicedNoteInput[],
  min: number,
  max: number,
  policy: FingeringOptions = {},
  delta = 0,
  register: number | "auto" = "auto",
): { material: Material; span: number; reattacks: number } {
  const EPS = 1e-6;
  const notes = voiced.map((n, id) => ({ ...n, id, pitch: n.pitch + delta }));
  const onsets = [...new Set(notes.map((n) => +n.start.toFixed(6)))].sort((a, b) => a - b);
  const sets = onsets.map((t) =>
    notes.filter((n) => n.start <= t + EPS && n.start + n.dur > t + EPS).sort((a, b) => a.pitch - b.pitch),
  );
  const pitchSets = sets.map((s) => s.map((n) => n.pitch));
  const reach = policy.maxReach ?? 4;
  const found = locate(pitchSets, min, max, policy, reach, register);
  if (!found)
    throw new FingeringError(
      diagnose(pitchSets, policy, reach, register, onsets, e.meter, pc(e.root + delta)),
    );
  const solution = found.result,
    span = found.span;
  const { path, octave, anchors } = solution;
  const events: MusicalEvent[] = [];
  let reattacks = 0;
  const open = new Map<number, MusicalEvent>();
  sets.forEach((set, i) => {
    const t = onsets[i];
    const fingers = assignFingers(path[i], anchors[i]);
    set.forEach((n, j) => {
      const pos = path[i][j];
      const string = 6 - pos.string;
      const current = open.get(n.id);
      if (current && current.string === string && current.fret === pos.fret) return;
      if (current) {
        current.durationTicks = Math.round(t * 480) - current.startTick;
        reattacks++;
      }
      const event: MusicalEvent = {
        id: n.id + ":" + i,
        track: "lead",
        pitch: n.pitch + octave,
        startTick: Math.round(t * 480),
        durationTicks: Math.round((n.start + n.dur - t) * 480),
        velocity: n.voice === "melody" ? 96 : n.voice === "bass" ? 80 : 68,
        string,
        fret: pos.fret,
        voice: n.voice,
        part: n.voice === "melody" || n.voice === "second" ? "upper" : "lower",
        finger: fingers[j].finger,
        stretch: fingers[j].stretch || undefined,
        barre: fingers[j].barre || undefined,
        position: anchors[i],
      };
      open.set(n.id, event);
      events.push(event);
    });
  });
  events.sort((a, b) => a.startTick - b.startTick || (b.pitch ?? 0) - (a.pitch ?? 0));
  return {
    span,
    reattacks,
    material: {
      id: newId(),
      title: e.title,
      source: "study",
      score: {
        events,
        durationTicks: Math.round(e.beats * 480),
        tempo: [{ tick: 0, bpm: e.tempo ?? 84 }],
        beatsPerBar: e.meter,
      },
      harmony: e.chords.map((h) => ({ ...h, root: pc(h.root + delta) })),
      tuning: [...tuning],
      root: pc(e.root + delta),
      min: solution.min,
      max: solution.max,
      registerShift: octave,
      fingering: { span, reach, revoiced: [], shifts: positionShifts(anchors, onsets) },
    },
  };
}
export type VoicedNoteInput = { pitch: number; start: number; dur: number; voice: string };
