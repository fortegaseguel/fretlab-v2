import { PPQ, type MusicalEvent } from "./model";
import { spellIn, type HarmonySpan } from "../harmonic-map";
import { spellOver } from "../theory";

/** One written figure. Long or syncopated notes become several tied figures. */
export interface Figure {
  duration: string;
  dotted: boolean;
  ticks: number;
  /** Position of this figure and of the attack it belongs to. */
  at: number;
  onset?: number;
  release?: number;
  pitches?: number[];
  tieNext?: boolean;
  /** Third of a beat: drawn inside a 3:2 bracket. */
  triplet?: boolean;
  /** Technique that joins this note to the previous one. */
  join?: "H" | "P" | "sl.";
  /** Technique of this note alone, written above it. */
  mark?: string;
}

const plain: [number, string, boolean][] = [
  [1920, "w", false],
  [1440, "h", true],
  [960, "h", false],
  [720, "q", true],
  [480, "q", false],
  [360, "8", true],
  [240, "8", false],
  [180, "16", true],
  [120, "16", false],
  [60, "32", false],
];
const triplets: [number, string, boolean][] = [
  [320, "q", false],
  [160, "8", false],
  [80, "16", false],
];
const joins = { "hammer-on": "H", "pull-off": "P", "slide-up": "sl.", "slide-down": "sl." } as const;

/** Size of a bend in whole tones, as guitarists read it: ½, 1, 1½. */
export function bendTones(semitones: number) {
  const halves = Math.round(semitones);
  return (halves >= 2 || !halves ? Math.floor(halves / 2) : "") + (halves % 2 ? "½" : "");
}
function markOf(e: MusicalEvent) {
  const tones = bendTones(e.bendSemitones ?? 2);
  const own =
    e.articulation === "bend"
      ? "↑" + tones
      : e.articulation === "bend-release"
        ? "↑" + tones + "↓"
        : e.articulation === "dead"
          ? "×"
          : e.articulation === "ghost"
            ? "( )"
            : e.palm || e.articulation === "palm-mute"
              ? "P.M."
              : "";
  return [own, e.vibrato || e.articulation === "vibrato" ? "∿" : ""].filter(Boolean).join(" ") || undefined;
}

/** Splits a span into figures that keep the beats visible. Null when it needs an unsupported value. */
function split(from: number, to: number, barStart: number, thirds: Set<number>) {
  const out: Pick<Figure, "duration" | "dotted" | "ticks" | "at" | "triplet">[] = [];
  let at = from;
  while (at < to) {
    const offset = at - barStart,
      beat = Math.floor(offset / PPQ),
      inBeat = offset % PPQ,
      left = to - at;
    const triplet = thirds.has(beat);
    let limit = left;
    if (triplet) limit = Math.min(left, PPQ - inBeat);
    else {
      // Stop before the next triplet beat, and do not hide the beat behind odd values.
      for (let b = beat + 1; b * PPQ < offset + left; b++)
        if (thirds.has(b)) {
          limit = Math.min(limit, b * PPQ - offset);
          break;
        }
      const simple = plain.some(([ticks]) => ticks === limit);
      const syncopated = inBeat === PPQ / 2 && (limit === PPQ || limit === PPQ * 1.5);
      if (inBeat && limit > PPQ - inBeat && !(simple && syncopated)) limit = PPQ - inBeat;
    }
    const figure = (triplet && (inBeat || limit < PPQ) ? triplets : plain).find(([ticks]) => ticks <= limit);
    if (!figure) return null;
    out.push({
      duration: figure[1],
      dotted: figure[2],
      ticks: figure[0],
      at,
      triplet: (triplet && figure[0] < PPQ) || undefined,
    });
    at += figure[0];
  }
  return out;
}

/** Figures of one voice in one bar, or null when the tablature has to be used instead. */
export function barFigures(events: MusicalEvent[], start: number, end: number): Figure[] | null {
  const onsets = new Map<number, MusicalEvent[]>();
  for (const e of events)
    if (e.pitch !== undefined && e.startTick < end && e.startTick + e.durationTicks > start)
      onsets.set(e.startTick, [...(onsets.get(e.startTick) ?? []), e]);
  const groups = [...onsets].sort(([a], [b]) => a - b);
  const thirds = new Set<number>();
  for (const [onset, notes] of groups)
    for (const tick of [onset, onset + notes[0].durationTicks]) {
      const inBeat = (tick - start) % PPQ;
      if (tick > start && tick < end && inBeat && inBeat % 80 === 0 && inBeat % 240)
        thirds.add(Math.floor((tick - start) / PPQ));
    }
  const out: Figure[] = [];
  let cursor = start;
  const rest = (to: number) => {
    const figures = split(cursor, to, start, thirds);
    if (figures) out.push(...figures);
    return !!figures;
  };
  for (const [onset, notes] of groups) {
    const release = onset + notes[0].durationTicks;
    const a = Math.max(start, onset),
      b = Math.min(end, release);
    if (a < cursor || notes.some((n) => n.durationTicks !== notes[0].durationTicks)) return null;
    if (a > cursor && !rest(a)) return null;
    const figures = split(a, b, start, thirds);
    if (!figures) return null;
    const pitches = [...new Set(notes.map((n) => n.pitch!))].sort((l, r) => l - r);
    const articulation = notes.find((n) => n.articulation && n.articulation in joins)?.articulation;
    figures.forEach((f, i) =>
      out.push({
        ...f,
        onset,
        release,
        pitches,
        tieNext: i < figures.length - 1 || release > end || undefined,
        mark: !i && onset >= start ? markOf(notes[0]) : undefined,
        join: !i && onset >= start && articulation ? joins[articulation as keyof typeof joins] : undefined,
      }),
    );
    cursor = b;
  }
  return cursor < end && !rest(end) ? null : out;
}

/**
 * Detached notes such as 0.65 beats have no figure of their own, but their attacks are regular.
 * Write them as the next whole eighth that fits before the following attack.
 */
function writable(events: MusicalEvent[]) {
  if (events.every((e) => !(e.durationTicks % 60) || !(e.durationTicks % 80))) return events;
  const onsets = [...new Set(events.map((e) => e.startTick))].sort((a, b) => a - b);
  return events.map((e) => {
    if (!(e.durationTicks % 60) || !(e.durationTicks % 80)) return e;
    const next = onsets.find((t) => t > e.startTick) ?? Infinity;
    const eighth = PPQ / 2;
    return {
      ...e,
      durationTicks: Math.min(Math.ceil(e.durationTicks / eighth) * eighth, next - e.startTick),
    };
  });
}

/** Upper (melody) and lower (accompaniment) voices of a bar. */
export function barVoices(events: MusicalEvent[], start: number, end: number): Figure[][] | null {
  const lead = writable(events.filter((e) => e.track === "lead" && !e.countIn));
  const low = lead.filter((e) => e.part === "lower");
  const upper = barFigures(low.length ? lead.filter((e) => e.part !== "lower") : lead, start, end);
  if (!upper) return null;
  if (!low.some((e) => e.startTick < end && e.startTick + e.durationTicks > start)) return [upper];
  const lower = barFigures(low, start, end);
  return lower && [upper, lower];
}

/** Guitar music is written an octave above its sound, spelled by the chord and then by the key. */
export function staffKey(pitch: number, tonic?: number, chord?: HarmonySpan) {
  const name = spellOver(pitch, chord, tonic);
  const alter = [...name.slice(1)].reduce((n, s) => n + (s === "♯" ? 1 : -1), 0);
  return (
    name[0].toLowerCase() +
    (alter < 0 ? "b" : "#").repeat(Math.abs(alter)) +
    "/" +
    Math.floor((pitch - alter) / 12)
  );
}

const majorKeys = ["C", "G", "D", "A", "E", "B", "F#", "C#", "F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"];
const minorKeys = ["A", "E", "B", "F#", "C#", "G#", "D#", "A#", "D", "G", "C", "F", "Bb", "Eb", "Ab"];
export function signature(tonic: number, minor: boolean) {
  const name = spellIn(tonic, tonic).replace("♭", "b").replace("♯", "#");
  return (minor ? minorKeys : majorKeys).includes(name) ? name + (minor ? "m" : "") : "C";
}
