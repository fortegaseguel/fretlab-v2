import type { MusicalEvent, TrackId } from "./components/model";

/**
 * Turns written events into guitar gestures for the audio engine.
 *
 * A gesture is one plucked string. Notes that a guitarist plays without picking
 * again — ties, hammer-ons, pull-offs, legato and slides on the same string —
 * join the gesture that started them: the sound keeps decaying and only its
 * pitch moves. That is what removes the "jump" of retriggering every note.
 * Pitch motion is expressed as points in semitones relative to the first pitch,
 * at absolute seconds, ready for `playbackRate` ramps.
 */
export interface PitchPoint {
  time: number;
  semitones: number;
}
export interface Gesture {
  id: string;
  track: TrackId;
  pitch: number;
  start: number;
  end: number;
  velocity: number;
  points: PitchPoint[];
  /** Small re-excitations inside the gesture (hammer-ons), as gain multipliers. */
  accents: { time: number; gain: number }[];
  vibrato?: { from: number; depth: number };
  palmMute?: boolean;
  ghost?: boolean;
  dead?: boolean;
  /** Starts without a pick attack (a slide or hammer into the first note). */
  soft?: boolean;
}

const legatoArticulations = new Set(["legato", "hammer-on", "pull-off", "slide-up", "slide-down", "tie"]);
const smooth = (t: number) => t * t * (3 - 2 * t);
export const slideSeconds = (semitones: number) => 0.065 + 0.021 * Math.abs(semitones);

export function normalizedVelocity(v: number) {
  return Math.max(0.02, Math.min(1, v > 1 ? v / 127 : v));
}

/** Adds an eased glide between two pitch values, keeping every written point. */
function glide(points: PitchPoint[], from: number, to: number, a: number, b: number) {
  const steps = Math.max(2, Math.min(16, Math.ceil((b - a) * 120)));
  points.push({ time: a, semitones: from });
  for (let j = 1; j < steps; j++) {
    const t = j / steps;
    points.push({ time: a + (b - a) * t, semitones: from + (to - from) * smooth(t) });
  }
  points.push({ time: b, semitones: to });
}

/** Does `next` continue the string that `prev` set ringing, without a new pick? */
export function continues(prev: MusicalEvent, next: MusicalEvent) {
  if (next.independentSlide || prev.articulation === "dead") return false;
  if (prev.track !== "lead" || next.track !== "lead") return false;
  if (prev.string === undefined || prev.string !== next.string) return false;
  if (Math.abs(prev.startTick + prev.durationTicks - next.startTick) > 12) return false;
  return !!next.continued || legatoArticulations.has(next.articulation ?? "");
}

export function perform(
  events: MusicalEvent[],
  secondsPerTick: number,
  window: { start: number; end: number; origin: number } = {
    start: 0,
    end: Infinity,
    origin: 0,
  },
): Gesture[] {
  const time = (tick: number) => window.origin + (tick - window.start) * secondsPerTick;
  const sorted = events
    .filter((e) => !e.muted && e.pitch !== undefined && e.startTick < window.end)
    .sort((a, b) => a.startTick - b.startTick || (a.string ?? 0) - (b.string ?? 0));
  // Index the next attack on each string, to stop a string when it is picked again.
  const nextOnString = new Map<MusicalEvent, MusicalEvent>();
  const lastOnString = new Map<number, MusicalEvent>();
  for (const e of sorted) {
    if (e.track !== "lead" || e.string === undefined) continue;
    const prev = lastOnString.get(e.string);
    if (prev) nextOnString.set(prev, e);
    lastOnString.set(e.string, e);
  }
  const consumed = new Set<MusicalEvent>();
  const gestures: Gesture[] = [];
  for (const e of sorted) {
    if (consumed.has(e)) continue;
    // Follow the legato chain on this string.
    const chain = [e];
    for (;;) {
      const last = chain.at(-1)!;
      const candidate = nextOnString.get(last);
      if (!candidate || candidate.startTick <= last.startTick || !continues(last, candidate)) break;
      chain.push(candidate);
    }
    const tail = chain.at(-1)!;
    let endTick = tail.startTick + tail.durationTicks;
    const repick = nextOnString.get(tail)?.startTick;
    if (repick !== undefined && repick < endTick) endTick = repick;
    if (tail.articulation === "staccato")
      endTick = Math.min(endTick, tail.startTick + tail.durationTicks * 0.45);
    if (tail.articulation === "dead") endTick = Math.min(endTick, tail.startTick + 0.065 / secondsPerTick);
    if (tail.palm || tail.articulation === "palm-mute" || tail.articulation === "ghost")
      endTick = Math.min(endTick, tail.startTick + Math.max(1, 0.14 / secondsPerTick));
    endTick = Math.min(endTick, window.end);
    if (endTick <= window.start) {
      chain.forEach((n) => consumed.add(n));
      continue;
    }
    const startTick = Math.max(window.start, e.startTick + (e.attackOffsetTicks ?? 0));
    const base = e.pitch!;
    const start = time(startTick),
      end = time(endTick);
    const points: PitchPoint[] = [];
    const accents: Gesture["accents"] = [];
    let vibrato: Gesture["vibrato"];
    const span = (n: MusicalEvent) => {
      const a = time(Math.max(window.start, n.startTick));
      return [a, Math.max(a + 0.02, time(Math.min(endTick, n.startTick + n.durationTicks)))] as const;
    };
    // Articulations that belong to the first note alone.
    const [s0, e0] = span(e);
    const first = e.pitchCurve?.length
      ? e.pitchCurve.map((p) => ({ time: s0 + p.at * (e0 - s0), semitones: p.semitones }))
      : undefined;
    if (first && !e.continued) points.push(...first);
    else if ((e.articulation === "slide-up" || e.articulation === "slide-down") && !e.continued) {
      // A slide into the note from below or above.
      const from = e.fromPitch !== undefined ? e.fromPitch - base : e.articulation === "slide-up" ? -2 : 2;
      glide(points, from, 0, s0, Math.min(e0, s0 + slideSeconds(from)));
    } else if (e.articulation === "bend" || e.articulation === "bend-release") {
      const amount = e.bendSemitones ?? 2;
      const release = e.articulation === "bend-release";
      const d = e0 - s0;
      points.push({ time: s0, semitones: 0 });
      glide(points, 0, amount, s0 + d * 0.1, s0 + d * (release ? 0.4 : 0.55));
      if (release) glide(points, amount, 0, s0 + d * 0.6, s0 + d * 0.9);
    }
    if (e.vibrato || e.articulation === "vibrato") vibrato = { from: s0 + (e0 - s0) * 0.25, depth: 22 };
    // Pitch motion between the notes of the chain.
    for (let i = 1; i < chain.length; i++) {
      const prev = chain[i - 1],
        n = chain[i];
      const from = prev.pitch! - base,
        to = n.pitch! - base;
      const at = time(Math.max(window.start, n.startTick));
      if (n.articulation === "slide-up" || n.articulation === "slide-down") {
        const [ps] = span(prev);
        const length = Math.min(slideSeconds(to - from), Math.max(0.02, (at - ps) * 0.6));
        glide(points, from, to, at - length * 0.85, at + length * 0.15);
      } else if (to !== from) {
        // Hammer-on, pull-off or legato: the finger changes the pitch almost at once.
        points.push({ time: at - 0.006, semitones: from }, { time: at, semitones: to });
        accents.push({ time: at, gain: n.articulation === "pull-off" ? 0.85 : 0.7 });
      }
      if (
        n.vibrato ||
        n.articulation === "vibrato" ||
        (n.articulation === "tie" && prev.articulation === "vibrato")
      ) {
        const [ns, ne] = span(n);
        vibrato = { from: ns + (ne - ns) * 0.2, depth: 22 };
      }
      if (n.pitchCurve?.length) {
        const [ns, ne] = span(n);
        for (const p of n.pitchCurve)
          points.push({ time: ns + p.at * (ne - ns), semitones: to + p.semitones });
      } else if (n.articulation === "bend" || n.articulation === "bend-release") {
        const [ns, ne] = span(n);
        const amount = n.bendSemitones ?? 2;
        glide(points, to, to + amount, ns + (ne - ns) * 0.1, ns + (ne - ns) * 0.55);
        if (n.articulation === "bend-release") glide(points, to + amount, to, ns + (ne - ns) * 0.6, ne);
      }
      consumed.add(n);
    }
    consumed.add(e);
    points.sort((a, b) => a.time - b.time);
    gestures.push({
      id: e.id,
      track: e.track,
      pitch: base,
      start,
      end: Math.max(start + 0.03, end),
      velocity: normalizedVelocity(e.velocity) * (e.articulation === "ghost" ? 0.25 : 1),
      points: points.filter((p) => p.time >= start - 1e-6),
      accents,
      vibrato,
      dead: e.articulation === "dead" || undefined,
      palmMute: e.palm || e.articulation === "palm-mute" || undefined,
      ghost: e.articulation === "ghost" || undefined,
      soft: !!e.continued || undefined,
    });
  }
  return gestures;
}
