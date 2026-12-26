import type { MusicalEvent } from "./components/model";

/** Notes the guitar actually plays: lead notes with a place on the neck that are not silenced. */
export const playedLead = (events: MusicalEvent[]) =>
  events.filter(
    (e) =>
      e.track === "lead" &&
      !e.muted &&
      e.pitch !== undefined &&
      e.string !== undefined &&
      e.fret !== undefined,
  );

/** A tied note continues the one before it: it sounds, but the hand does not press it again. */
const attacked = (e: MusicalEvent) => e.articulation !== "tie";

export function nextAttack(
  events: MusicalEvent[],
  tick: number,
  range: [number, number],
  loop = false,
): MusicalEvent[] {
  return upcomingAttacks(events, tick, range, loop, 1)[0] ?? [];
}

/**
 * The next attacks the hand will play, as the neck announces them. Only notes that will sound and be
 * pressed: silenced voices and tied continuations are not announced.
 */
export function upcomingAttacks(
  events: MusicalEvent[],
  tick: number,
  range: [number, number],
  loop = false,
  count = 3,
): MusicalEvent[][] {
  const lead = playedLead(events).filter(
    (e) => attacked(e) && e.startTick >= range[0] && e.startTick < range[1],
  );
  const times = [...new Set(lead.map((e) => e.startTick))].sort((a, b) => a - b);
  const future = times.filter((t) => t > tick);
  if (loop) future.push(...times.filter((t) => t <= tick));
  return future.slice(0, count).map((t) => lead.filter((e) => e.startTick === t));
}
