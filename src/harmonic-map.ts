import { noteName } from "./music";
import { compVoicings } from "./voicing";
import type { Score } from "./components/model";
import { scoreMeasures } from "./components/score-measures";
export interface HarmonySpan {
  start: number;
  end: number;
  root: number;
  quality:
    | "major"
    | "minor"
    | "dim"
    | "aug"
    | "7"
    | "m7"
    | "maj7"
    | "7alt"
    | "7b9"
    | "mMaj7"
    | "m6"
    | "m7b5"
    | "dim7";
  origin: "written" | "pedagogical" | "inferred" | "modified";
  bass?: number;
  partial?: boolean;
  /** A diminished chord written with a flat: it goes down, A♭°7 to Gm7. */
  lowered?: boolean;
}
export const formulas = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  "7": [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  "7alt": [0, 4, 6, 10, 13],
  "7b9": [0, 4, 7, 10, 13],
  mMaj7: [0, 3, 7, 11],
  m6: [0, 3, 7, 9],
  m7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
};
const pc = (n: number) => ((n % 12) + 12) % 12;
const tonicNames = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const letterNames = ["C", "D", "E", "F", "G", "A", "B"];
const letterPcs = [0, 2, 4, 5, 7, 9, 11];
const degreeSteps = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
/** Spell a pitch class by its degree in a key (B♭ in F, A♯ never), or plainly without a key. */
export function spellIn(pitch: number, tonic?: number) {
  if (tonic === undefined) return noteName(pc(pitch));
  const semis = pc(pitch - tonic);
  const first = letterNames.indexOf(tonicNames[pc(tonic)][0]);
  let letter = (first + degreeSteps[semis]) % 7;
  let diff = pc(pitch - letterPcs[letter]);
  // In flat keys the ♭5 would be C♭, F♭ or a double flat: read it as the ♯4, B in F.
  if (semis === 6 && diff > 6 && (diff < 11 || letter === 0 || letter === 3)) {
    letter = (first + 3) % 7;
    diff = pc(pitch - letterPcs[letter]);
  }
  if (diff > 2 && diff < 10) return noteName(pc(pitch));
  return letterNames[letter] + (diff <= 2 ? "♯".repeat(diff) : "♭".repeat(12 - diff));
}
/** Name of a chord root. A diminished chord leads up, so its root is the raised degree: C♯°7 to Dm7. */
export function rootName(h: HarmonySpan, tonic?: number) {
  const plain = spellIn(h.root, tonic);
  if (tonic === undefined || h.lowered || (h.quality !== "dim7" && h.quality !== "dim")) return plain;
  const semis = pc(h.root - tonic);
  if (![1, 3, 6, 8, 10].includes(semis)) return plain;
  const letter = (letterNames.indexOf(tonicNames[pc(tonic)][0]) + degreeSteps[semis - 1]) % 7;
  const diff = pc(h.root - letterPcs[letter]);
  return diff > 1 ? noteName(pc(h.root)) : letterNames[letter] + "♯".repeat(diff);
}
export function chordName(h: HarmonySpan, tonic?: number) {
  return (
    rootName(h, tonic) +
    {
      major: "",
      minor: "m",
      dim: "dim",
      aug: "+",
      "7": "7",
      m7: "m7",
      maj7: "maj7",
      "7alt": "7alt",
      "7b9": "7♭9",
      mMaj7: "m(maj7)",
      m6: "m6",
      m7b5: "m7♭5",
      dim7: "°7",
    }[h.quality] +
    (h.bass !== undefined && pc(h.bass) !== pc(h.root) ? "/" + spellIn(h.bass, tonic) : "")
  );
}
export function chordAt(notes: number[], start: number, end: number): HarmonySpan | undefined {
  const pcs = new Set(notes.map(pc));
  if (pcs.size === 2) {
    const [a, b] = [...pcs];
    for (const root of [a, b]) {
      const third = pc((root === a ? b : a) - root);
      if (third === 3 || third === 4)
        return {
          start,
          end,
          root,
          quality: third === 3 ? "minor" : "major",
          origin: "inferred",
          partial: true,
          bass: pc(Math.min(...notes)),
        };
    }
    return;
  }
  if (pcs.size < 3) return;
  for (const root of pcs)
    for (const [quality, ints] of Object.entries(formulas)) {
      if (ints.length === pcs.size && ints.every((i) => pcs.has(pc(root + i))))
        return {
          start,
          end,
          root,
          quality: quality as HarmonySpan["quality"],
          origin: "inferred",
          bass: pc(Math.min(...notes)),
        };
    }
}
export function inferHarmony(score: Score): HarmonySpan[] {
  const groups = new Map<number, number[]>();
  for (const e of score.events) {
    if (e.pitch === undefined || e.track !== "lead") continue;
    groups.set(e.startTick, [...(groups.get(e.startTick) ?? []), e.pitch]);
  }
  const result: HarmonySpan[] = [];
  for (const [tick, notes] of groups) {
    const end = Math.min(
      ...score.events
        .filter((e) => e.startTick === tick && e.track === "lead")
        .map((e) => e.startTick + e.durationTicks),
    );
    const h = chordAt(notes, tick, end);
    if (h) result.push(h);
  }
  return result.sort((a, b) => a.start - b.start);
}
export function progression(score: Score, root: number, degrees: number[], minor = false): HarmonySpan[] {
  const scale = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  return scoreMeasures(score).map((m, i) => {
    const d = degrees[i % degrees.length];
    const n = scale[d];
    const ints = [0, 2, 4].map((j) => scale[(d + j) % 7] + 12 * Math.floor((d + j) / 7) - n);
    const quality = ints[1] === 3 ? (ints[2] === 6 ? "dim" : "minor") : "major";
    return { start: m.start, end: m.end, root: pc(root + n), quality, origin: "pedagogical" };
  });
}
export function backingEvents(spans: HarmonySpan[]) {
  const voicings = compVoicings(spans.map((h) => ({ root: h.root, intervals: formulas[h.quality] })));
  return spans.flatMap((h, i) => [
    {
      id: "bass:" + i,
      track: "bass" as const,
      pitch: 36 + pc(h.root),
      startTick: h.start,
      durationTicks: h.end - h.start,
      velocity: 75,
    },
    ...voicings[i].map((pitch, j) => ({
      id: "comp:" + i + ":" + j,
      track: "harmony" as const,
      pitch,
      startTick: h.start,
      durationTicks: h.end - h.start,
      velocity: 50,
    })),
  ]);
}

export function intervalContext(notes: number[][], step: number, root: number): HarmonySpan[] {
  return notes.map((ns, i) => {
    const exact = chordAt(ns, i * step, (i + 1) * step);
    if (exact) return { ...exact, origin: "pedagogical" as const };
    const scale = [0, 2, 4, 5, 7, 9, 11];
    const options = scale
      .map((n, d) => {
        const third = scale[(d + 2) % 7] + 12 * Math.floor((d + 2) / 7) - n;
        const fifth = scale[(d + 4) % 7] + 12 * Math.floor((d + 4) / 7) - n;
        const quality: HarmonySpan["quality"] = third === 3 ? (fifth === 6 ? "dim" : "minor") : "major";
        const h: HarmonySpan = {
          start: i * step,
          end: (i + 1) * step,
          root: pc(root + n),
          quality,
          origin: "pedagogical",
        };
        const pitches = formulas[quality].map((v) => pc(h.root + v));
        return {
          h,
          c:
            ns.filter((p) => pitches.includes(pc(p))).length * 10 +
            (pitches.includes(pc(ns[0])) ? 2 : 0) +
            (d === 0 ? 1 : 0),
        };
      })
      .sort((a, b) => b.c - a.c);
    return options[0].h;
  });
}
