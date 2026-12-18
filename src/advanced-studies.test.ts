import { describe, expect, it } from "vitest";
import { advancedStudies } from "./advanced-studies";
import { unitTitlesFor } from "./course";
import { plain, realize } from "./guided-material";
import { formulas } from "./harmonic-map";
import { interpret } from "./interpretation";
import { localStudy, workshops } from "./workshops";
import { barVoices, bendTones } from "./components/notation-figures";
import { scoreMeasures } from "./components/score-measures";
import { soundingPitch } from "./components/model";
import { perform } from "./performance";

const all = Object.entries(advancedStudies).flatMap(([chapter, list]) =>
  list.map((e) => [chapter, e] as const),
);
const links = ["hammer-on", "pull-off", "slide-up", "slide-down"];

describe("advanced studies", () => {
  it("has one for each unit of its workshop", () => {
    for (const [chapter, list] of Object.entries(advancedStudies))
      if (chapter === "interchange") expect(list.length).toBeLessThan(unitTitlesFor(chapter).length);
      else expect(list.length, chapter).toBe(workshops[chapter].length);
  });
  for (const [, e] of all)
    it(
      e.title,
      () => {
        const missing: number[] = [];
        for (let delta = 0; delta < 12; delta++) {
          expect(localStudy(e.intention, delta)).not.toMatch(/[{}]|undefined/);
          const m = realize(e, 0, 12, { maxSpan: 3, maxReach: 4 }, delta);
          expect(m.fingering!.revoiced, "+" + delta).toEqual([]);
          if (m.fingering!.adapted) missing.push(delta);
          const events = m.score.events;
          // The melody is the same with or without its techniques.
          const sounding = plain(e).attacks.flatMap((a) =>
            a.notes.map((n) => n + delta + (m.registerShift ?? 0)),
          );
          expect(events.map(soundingPitch)).toEqual(sounding);
          for (const ev of events) {
            if (ev.articulation === "bend" || ev.articulation === "bend-release") {
              expect(ev.string).toBeGreaterThanOrEqual(3);
              expect(ev.fret).toBeGreaterThanOrEqual(5);
            }
            if (links.includes(ev.articulation ?? "")) {
              const p = events.filter((x) => x.startTick < ev.startTick).at(-1)!;
              expect(p.string).toBe(ev.string);
            }
          }
          for (const bar of scoreMeasures(m.score))
            expect(barVoices(events, bar.start, bar.end)).not.toBeNull();
          for (const g of perform(events, 0.001)) expect(g.end).toBeGreaterThan(g.start);
        }
        // The written key always has a route for every technique.
        expect(missing, e.title).not.toContain(0);
        const home = realize(e, 0, 12, { maxSpan: 3, maxReach: 4 });
        const reading = interpret(home.score.events, scoreMeasures(home.score), home.harmony!, home.root);
        expect(reading.designed).toBe(true);
        expect(reading.choices.length).toBeGreaterThan(1);
      },
      60000,
    );
  it("reads bends in whole tones", () => {
    expect([1, 2, 3, 4].map(bendTones)).toEqual(["½", "1", "1½", "2"]);
  });
  it("is rhythmically and melodically varied", () => {
    for (const [, e] of all) {
      const bars = Array.from({ length: e.beats / e.meter }, (_, i) =>
        e.attacks.filter((a) => Math.floor(a.beat / e.meter + 1e-6) === i),
      );
      const rhythms = new Set(
        bars.map((b) => b.map((a) => (a.beat % e.meter).toFixed(2) + ":" + a.duration).join(" ")),
      );
      const pitches = e.attacks.map((a) => a.notes.at(-1)!);
      // This one repeats its melody three times on purpose: only the harmony changes.
      const least = e.title === "Una melodía, tres armonías" ? 0.25 : 0.5;
      expect(rhythms.size / bars.length, e.title).toBeGreaterThanOrEqual(least);
      expect(Math.max(...pitches) - Math.min(...pitches), e.title).toBeGreaterThanOrEqual(5);
      expect(new Set(e.attacks.map((a) => a.duration)).size, e.title).toBeGreaterThanOrEqual(3);
    }
  });
  it("rests on chord tones or named tensions", () => {
    const tensions: Record<string, number[]> = {
      maj7: [2, 6, 9],
      m7: [2, 5, 9],
      "7": [2, 6, 9],
      "7alt": [1, 3, 8],
      "7b9": [],
      m7b5: [5],
      major: [2, 9],
      minor: [2],
      m6: [2],
      mMaj7: [2],
      dim: [],
      aug: [],
    };
    for (const [, e] of all)
      for (const a of plain(e).attacks) {
        if (a.duration < 2) continue;
        const h = e.chords.find((c) => c.start <= a.beat * 480 && a.beat * 480 < c.end)!;
        const i = (a.notes.at(-1)! - h.root + 120) % 12;
        expect(
          [...formulas[h.quality].map((n) => n % 12), ...tensions[h.quality]],
          e.title + " " + a.beat,
        ).toContain(i);
      }
  });
});
