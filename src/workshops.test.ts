import { it, expect } from "vitest";
import { workshops, localStudy } from "./workshops";
import { realize } from "./guided-material";
import { curriculum } from "./curriculum";
for (const [chapter, units] of Object.entries(workshops)) {
  it(
    chapter + " has four distinct playable stages per study in every key",
    () => {
      expect(curriculum.slice(1).some((l) => l.chapters.includes(chapter))).toBe(true);
      const adapted = new Set<string>();
      for (const unit of units) {
        expect(unit.examples).toHaveLength(4);
        expect(new Set(unit.examples.map((e) => JSON.stringify([e.attacks, e.chords]))).size).toBe(4);
        for (const e of unit.examples) {
          for (const phrase of [unit.theory, unit.question!, unit.answer!, unit.challenge!, e.intention])
            expect(localStudy(phrase, 1)).not.toMatch(/[{}]|undefined/);
          for (const a of e.attacks) {
            expect([0.5, 1, 1.5, 2, 3, 4]).toContain(a.duration);
            expect((a.beat % 4) + a.duration).toBeLessThanOrEqual(4);
          }
          for (let d = 0; d < 12; d++) {
            const m = realize(e, 0, 12, { strings: e.suggestedStrings }, d);
            if (!d && m.fingering?.revoiced.length) adapted.add(e.title + " " + m.fingering.revoiced.join());
            expect(
              m.score.events.every(
                (n) => n.fret! >= m.min && n.fret! <= m.max && n.pitch === m.tuning[n.string!] + n.fret!,
              ),
            ).toBe(true);
            if (e.suggestedStrings)
              expect(m.score.events.every((n) => e.suggestedStrings!.includes(6 - n.string!))).toBe(true);
          }
        }
      }
      expect([...adapted]).toEqual([]);
    },
    20000,
  );
}

import { crossings } from "./components/PassageLab";
import { scoreMeasures } from "./components/score-measures";
it("shows the same resolution above different bass notes and measures the actual delay", () => {
  const [onTime, early, late] = workshops.timing[0].examples.map((e) => realize(e, 0, 12).score);
  expect([onTime, early, late].map((s) => crossings(s.events, scoreMeasures(s))[1]?.distance)).toEqual([
    -1, 0, 0,
  ]);
  const [perfect, broken] = workshops.timing[2].examples;
  expect(perfect.attacks).toEqual(broken.attacks);
  expect(perfect.chords[2].root).not.toBe(broken.chords[2].root);
});
it("keeps the three highest strings in CAGED and follows each open voicing", () => {
  const shapes = realize(workshops.navigation[0].examples[0], 0, 12, { strings: [1, 2, 3] }).score.events;
  expect(shapes.map((e) => e.fret)).toEqual([0, 1, 0, 5, 5, 3, 9, 8, 8, 12, 13, 12]);
  const [closed, d2, d3] = workshops.harmony[2].examples.map((e) =>
    e.attacks.slice(0, 4).map((a) => a.notes[0]),
  );
  expect(d2).toEqual([closed[2] - 12, closed[0], closed[1], closed[3]]);
  expect(d3).toEqual([closed[1] - 12, closed[0], closed[2], closed[3]]);
});
