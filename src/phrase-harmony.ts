import type { MusicalEvent } from "./components/model";
import { spellIn, type HarmonySpan } from "./harmonic-map";
import { chordOrigins, formation, pc } from "./theory";

// A held note can be a chord tone in one span and a tension in the next.
// Count each pitch class once, even in octave doublings or repeated riffs.
export function phraseHarmony(events: MusicalEvent[], h: HarmonySpan, tonic: number) {
  const notes = new Map<number, number>();
  for (const e of events) {
    if (
      e.track !== "lead" ||
      e.countIn ||
      e.pitch === undefined ||
      e.articulation === "dead" ||
      e.startTick >= h.end ||
      e.startTick + e.durationTicks <= h.start
    )
      continue;
    const interval = pc(e.pitch - h.root);
    if (!notes.has(interval)) notes.set(interval, e.pitch);
  }
  const chord = formation(h, spellIn(h.root, tonic));
  const played = Array.from(notes, ([interval, midi]) => ({
    midi,
    interval,
    tone: chord.find((n) => pc(n.semitones) === interval),
  }));
  const colors = played.filter((n) => !n.tone);
  const candidates = chordOrigins(h, tonic)
    .map((o) => ({
      ...o,
      outside: colors.filter((n) => !o.notes.includes(n.interval)),
    }))
    .sort((a, b) => a.outside.length - b.outside.length);
  const matches = candidates.filter((o) => !o.outside.length);
  // Compare a single degree while all the other notes stay fixed.
  const contrast = colors.length
    ? matches.flatMap((a, i) =>
        matches.slice(i + 1).flatMap((b) => {
          const differences = a.notes.filter((n, j) => n !== b.notes[j]);
          if (differences.length !== 1) return [];
          const degree = a.notes.indexOf(differences[0]);
          return [{ degree, modes: [a, b] }];
        }),
      )[0]
    : undefined;
  // A listening exercise, not a claim about the original voice leading.
  const color = colors[0];
  const target =
    color &&
    chord
      .flatMap((n) => {
        const up = pc(n.semitones - color.interval);
        return [up, up - 12].map((distance) => ({ ...n, distance, midi: color.midi + distance }));
      })
      .sort((a, b) => Math.abs(a.distance) - Math.abs(b.distance))[0];
  return { played, colors, candidates, matches, target, contrast };
}
