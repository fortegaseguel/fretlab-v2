import { PPQ, type MusicalEvent } from "./components/model";
const pc = (n: number) => ((n % 12) + 12) % 12;
export type StyleId = "rock" | "blues" | "swing" | "funk" | "pop" | "latin" | "ballad" | "fusion";
export const STYLES: Record<StyleId, string> = {
  rock: "Rock",
  blues: "Blues",
  swing: "Jazz swing",
  funk: "Funk",
  pop: "Pop",
  latin: "Latin",
  ballad: "Balada",
  fusion: "Fusión",
};
export interface BackingChord {
  root: number;
  intervals: number[];
  duration: number;
  bass?: number | null;
  voicing?: number[];
  bassMidi?: number;
  /** Root of the chord that follows, so the walking bass can lead to it. */
  next?: number;
}
export interface BackingPattern {
  kick: readonly number[];
  snare: readonly number[];
  hat: readonly number[];
  bass: readonly number[];
  chord: readonly number[];
}
const patterns: Record<StyleId, BackingPattern> = {
  rock: {
    kick: [0, 2, 2.5],
    snare: [1, 3],
    hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
    bass: [0, 1.5, 2, 3.5],
    chord: [0, 2],
  },
  blues: {
    kick: [0, 2],
    snare: [1, 3],
    hat: [0, 2 / 3, 1, 1 + 2 / 3, 2, 2 + 2 / 3, 3, 3 + 2 / 3],
    bass: [0, 1, 2, 3],
    chord: [0, 1 + 2 / 3, 2, 3 + 2 / 3],
  },
  swing: {
    kick: [0],
    snare: [1, 3],
    hat: [0, 1, 1 + 2 / 3, 2, 3, 3 + 2 / 3],
    bass: [0, 1, 2, 3],
    chord: [0.5, 2 + 2 / 3],
  },
  funk: {
    kick: [0, 0.75, 2, 2.75],
    snare: [1, 2.5, 3],
    hat: [0, 0.25, 0.5, 0.75, 1, 1.5, 1.75, 2, 2.25, 2.5, 3, 3.25, 3.75],
    bass: [0, 0.75, 1.75, 2.5, 3.25],
    chord: [0.75, 1.5, 2.75, 3.5],
  },
  pop: {
    kick: [0, 1.5, 2],
    snare: [1, 3],
    hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
    bass: [0, 2],
    chord: [0, 1, 2, 3],
  },
  latin: {
    kick: [0, 1.5, 2.5],
    snare: [1.5, 3],
    hat: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
    bass: [0, 1.5, 2.5, 3.5],
    chord: [0, 0.75, 1.5, 2.5, 3],
  },
  fusion: {
    kick: [0, 0.75, 1.75, 2.5, 3.25],
    snare: [1, 3],
    hat: [0, 0.5, 0.75, 1.25, 1.75, 2, 2.5, 2.75, 3.25, 3.75],
    bass: [0, 0.75, 1.75, 2.5, 3.25],
    chord: [0, 1.25, 2.75, 3.5],
  },
  ballad: {
    kick: [0],
    snare: [2],
    hat: [0, 1, 2, 3],
    bass: [0, 2.5],
    chord: [0, 2.5],
  },
};
/** Bars of five and seven are felt as 3+2 and 4+3. Others repeat the four-beat pattern. */
function groups(duration: number, meter: number) {
  const cycle = meter === 5 ? [3, 2] : meter === 7 ? [4, 3] : meter === 6 || meter === 3 ? [3] : [4];
  const out: [number, number][] = [];
  for (let at = 0, i = 0; at < duration; i++) {
    const limit = Math.min(cycle[i % cycle.length], duration - at);
    out.push([at, limit]);
    at += limit;
  }
  return out;
}
/** Deterministic patterns; pitches follow each chord rather than a global scale. */
export function backingEvents(
  chords: BackingChord[],
  style: StyleId,
  seed = 17,
  overrides?: Partial<BackingPattern>,
  meter = 4,
): MusicalEvent[] {
  const events: MusicalEvent[] = [];
  let beat = 0,
    index = 0;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const add = (
    track: MusicalEvent["track"],
    pitch: number,
    at: number,
    duration: number,
    velocity: number,
    chordIndex: number,
  ) =>
    events.push({
      id: "back-" + index++,
      track,
      pitch,
      startTick: Math.round(at * PPQ),
      durationTicks: Math.max(1, Math.round(duration * PPQ)),
      velocity: velocity * (0.93 + random() * 0.07),
      chordIndex,
    });
  const p = { ...patterns[style], ...overrides };
  chords.forEach((chord, chordIndex) => {
    const root = chord.bassMidi ?? 36 + pc(chord.bass ?? chord.root),
      upper = chord.intervals.filter((i) => i !== 0).slice(0, 4);
    for (const [bar, limit] of groups(chord.duration, meter)) {
      const at = beat + bar;
      const drums = (hits: readonly number[], pitch: number, velocity: number) =>
        hits
          .filter((h) => h < limit)
          .forEach((h) => add("drums", pitch, at + h, Math.min(0.16, limit - h), velocity, chordIndex));
      drums(p.kick, 36, 0.7);
      drums(p.snare, style === "latin" ? 37 : 38, 0.46);
      drums(p.hat, style === "swing" ? 51 : 42, 0.27);
      p.bass
        .filter((h) => h < limit)
        .forEach((h, i, hits) => {
          const leading =
            (style === "swing" || style === "blues") &&
            chord.next !== undefined &&
            i > 0 &&
            i === hits.length - 1 &&
            bar + limit >= chord.duration;
          const arrival = leading ? 36 + pc(chord.next!) : 0;
          // Boogie line on dominants, chord tones on every other quality.
          const line = [4, 10].every((n) => chord.intervals.includes(n)) ? [0, 4, 7, 9] : chord.intervals;
          const step = leading
            ? arrival - root + (arrival > root ? -1 : 1)
            : style === "blues"
              ? line[i % line.length]
              : style === "swing"
                ? (chord.intervals[i % chord.intervals.length] ?? 0)
                : i % 2
                  ? ([7, 8, 6].find((fifth) => chord.intervals.includes(fifth)) ?? 0)
                  : 0;
          add(
            "bass",
            root + step,
            at + h,
            Math.min(style === "funk" ? 0.28 : 0.75, limit - h),
            0.68,
            chordIndex,
          );
        });
      p.chord
        .filter((h) => h < limit)
        .forEach((h) =>
          (chord.voicing ?? upper.map((i) => 48 + chord.root + i)).forEach((pitch, voice) =>
            add(
              "harmony",
              pitch,
              at + h + voice * 0.012,
              Math.min(style === "funk" ? 0.2 : style === "ballad" ? 1.3 : 0.65, limit - h - voice * 0.012),
              0.38,
              chordIndex,
            ),
          ),
        );
    }
    beat += chord.duration;
  });
  return events.filter((e) => e.startTick + e.durationTicks <= beat * PPQ);
}
