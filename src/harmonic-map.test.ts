import { describe, it, expect } from "vitest";
import {
  chordAt,
  chordName,
  inferHarmony,
  progression,
  backingEvents,
  intervalContext,
} from "./harmonic-map";
import type { Score } from "./components/model";
const score: Score = {
  events: [
    { id: "a", track: "lead", pitch: 60, startTick: 0, durationTicks: 480, velocity: 80 },
    { id: "b", track: "lead", pitch: 64, startTick: 0, durationTicks: 480, velocity: 80 },
    { id: "c", track: "lead", pitch: 67, startTick: 0, durationTicks: 480, velocity: 80 },
  ],
  durationTicks: 3840,
  tempo: [{ tick: 0, bpm: 90 }],
  beatsPerBar: 4,
};
describe("harmonic context", () => {
  it("recognizes inversions", () => expect(chordName(chordAt([52, 55, 60], 0, 480)!)).toBe("C/E"));
  it("recognizes a partial third or sixth", () => {
    expect(chordName(chordAt([60, 64], 0, 480)!)).toBe("C");
    expect(chordAt([60, 64], 0, 480)?.partial).toBe(true);
    expect(chordName(chordAt([60, 69], 0, 480)!)).toBe("Am/C");
  });
  it("keeps ambiguous fourths unresolved in inference", () =>
    expect(chordAt([60, 65], 0, 480)).toBeUndefined());
  it("declares a pedagogical context for every attack", () =>
    expect(intervalContext([[60, 64], [62, 67], [64]], 480, 0)).toHaveLength(3));
  it("retains provenance", () => expect(inferHarmony(score)[0].origin).toBe("inferred"));
  it("creates explicitly pedagogical context", () => {
    const h = progression(score, 0, [0, 4]);
    expect(h.map((x) => chordName(x))).toEqual(["C", "G"]);
    expect(h.every((x) => x.origin === "pedagogical")).toBe(true);
    expect(backingEvents(h).every((e) => e.track === "bass" || e.track === "harmony")).toBe(true);
  });
});
