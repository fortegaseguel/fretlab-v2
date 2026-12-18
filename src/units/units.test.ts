import { describe, expect, it } from "vitest";
import { advancedCatalog } from "../advanced-catalog";
import { chapterOrder, curriculum } from "../curriculum";
import { studyFor, unitAt, unitTitlesFor } from "../course";
import { realize } from "../guided-material";
import { localStudy } from "../workshops";
import { moreUnits } from ".";
describe("studies from level 2 on", () => {
  it("offers at least ten per chapter, with different titles", () => {
    for (const chapter of curriculum.slice(1).flatMap((l) => l.chapters)) {
      const titles = unitTitlesFor(chapter);
      expect(titles.length, chapter).toBeGreaterThanOrEqual(10);
      expect(new Set(titles).size, chapter).toBe(titles.length);
    }
    for (const chapter of Object.keys(moreUnits)) expect(chapterOrder).toContain(chapter);
  });
  it("leaves the original studies in their place", () => {
    expect(unitAt("pent", 0)).toBeUndefined();
    expect(studyFor("pent", 0)).toBeDefined();
    const first = unitTitlesFor("pent").indexOf(moreUnits.pent[0].title);
    expect(unitAt("pent", first)).toBe(moreUnits.pent[0]);
    expect(studyFor("pent", first)).toBeUndefined();
  });
});
for (const [chapter, units] of Object.entries(moreUnits))
  it(
    chapter + " can be read and played in every key",
    () => {
      for (const u of units) {
        expect(u.examples).toHaveLength(4);
        expect(new Set(u.examples.map((e) => JSON.stringify([e.attacks, e.chords]))).size, u.title).toBe(4);
        for (let delta = 0; delta < 12; delta++) {
          for (const text of [
            u.theory,
            u.question!,
            u.answer!,
            u.challenge!,
            ...u.examples.flatMap((e) => [e.title, e.intention]),
          ])
            expect(localStudy(text, delta)).not.toMatch(/[{}]|undefined/);
          for (const e of u.examples) {
            const m = realize(e, 0, 12, {}, delta);
            expect(m.fingering!.revoiced, u.title + " " + e.title).toEqual([]);
            for (const n of m.score.events) {
              expect(n.pitch).toBe(m.tuning[n.string!] + n.fret!);
              expect(n.fret!).toBeLessThanOrEqual(19);
            }
            if (!delta) expect(m.fingering!.adapted, e.title).toBeFalsy();
          }
        }
      }
    },
    120000,
  );
it("gives its own title to every example that has its own tempo", () => {
  // The tempo chosen by the player is remembered by title.
  const tempos = new Map<string, Set<number | undefined>>();
  for (const u of Object.values(advancedCatalog).flat())
    for (const e of u.examples) tempos.set(e.title, (tempos.get(e.title) ?? new Set()).add(e.tempo));
  expect([...tempos].filter(([, t]) => t.size > 1).map(([title]) => title)).toEqual([]);
});
