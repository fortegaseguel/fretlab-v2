import { describe, expect, it } from "vitest";
import type { MusicalEvent } from "./components/model";
import { nextAttack, upcomingAttacks } from "./next-attack";

const note = (id: string, startTick: number, extra: Partial<MusicalEvent> = {}): MusicalEvent => ({
  id,
  track: "lead",
  pitch: 60,
  string: 1,
  fret: 5,
  startTick,
  durationTicks: 480,
  velocity: 90,
  ...extra,
});

describe("el mástil anuncia lo que va a sonar y pulsarse", () => {
  const events = [
    note("a", 0),
    note("bajo-silenciado", 480, { muted: true }),
    note("b", 960, { durationTicks: 480 }),
    note("b-ligada", 1440, { articulation: "tie" }),
    note("c", 1920),
    { ...note("banda", 2400), track: "accompaniment" as MusicalEvent["track"] },
  ];
  it("no anuncia voces silenciadas, continuaciones ligadas ni la banda", () => {
    const ids = upcomingAttacks(events, 0, [0, 4800], false, 5).map((a) => a.map((e) => e.id));
    expect(ids).toEqual([["b"], ["c"]]);
  });
  it("el próximo ataque salta lo que no se pulsa", () => {
    expect(nextAttack(events, 960, [0, 4800]).map((e) => e.id)).toEqual(["c"]);
    expect(nextAttack(events, 1920, [0, 4800], true).map((e) => e.id)).toEqual(["a"]);
  });
});
