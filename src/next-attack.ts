import type { MusicalEvent } from "./components/model";
export function nextAttack(
  events: MusicalEvent[],
  tick: number,
  range: [number, number],
  loop = false,
): MusicalEvent[] {
  const lead = events.filter(
    (e) =>
      e.track === "lead" &&
      e.pitch !== undefined &&
      e.string !== undefined &&
      e.fret !== undefined &&
      e.startTick >= range[0] &&
      e.startTick < range[1],
  );
  const next = Math.min(...lead.filter((e) => e.startTick > tick).map((e) => e.startTick));
  const target = Number.isFinite(next) ? next : loop ? Math.min(...lead.map((e) => e.startTick)) : Infinity;
  return Number.isFinite(target) ? lead.filter((e) => e.startTick === target) : [];
}

export function upcomingAttacks(
  events: MusicalEvent[],
  tick: number,
  range: [number, number],
  loop = false,
  count = 3,
): MusicalEvent[][] {
  const lead = events.filter(
    (e) =>
      e.track === "lead" &&
      e.pitch !== undefined &&
      e.string !== undefined &&
      e.fret !== undefined &&
      e.startTick >= range[0] &&
      e.startTick < range[1],
  );
  const times = [...new Set(lead.map((e) => e.startTick))].sort((a, b) => a - b);
  const future = times.filter((t) => t > tick);
  if (loop) future.push(...times.filter((t) => t <= tick));
  return future.slice(0, count).map((t) => lead.filter((e) => e.startTick === t));
}
