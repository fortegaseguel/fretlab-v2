import { describe, expect, it } from "vitest";
import { advancedCatalog } from "./advanced-catalog";
import { chapterOrder, introStepsFor, levelsFor, structuredChapters, unitAt, unitTitlesFor } from "./course";
import { openings, originalIdea, playFor, stepOpenings, stops } from "./narrative";
import { playTexts } from "./narrative-texts";
import { thirds, triads } from "./pilot-guides";
import { designedCadence } from "./cadence-studies";
import { localStudy } from "./workshops";

const steps: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Pitch classes named in a text, whatever their spelling. */
const sounding = (text: string) =>
  [...text.matchAll(/(?<![\p{L}])([A-G])([♯♭]?)(?=[^\p{L}]|m7|maj7|$)/gu)].map(
    ([, letter, sign]) => (steps[letter] + (sign === "♯" ? 1 : sign === "♭" ? 11 : 0)) % 12,
  );
const all = Object.entries(openings).flatMap(([c, list]) =>
  list.map((o, i) => ({ ...o, where: c + " " + i })),
);
describe("the voice of the lessons", () => {
  it("opens every lesson of every chapter", () => {
    expect(Object.keys(openings).sort()).toEqual([...chapterOrder].sort());
    for (const c of chapterOrder) {
      expect(openings[c].length, c).toBe(unitTitlesFor(c).length);
      for (const o of openings[c])
        for (const text of [o.have, o.add, o.change, o.first])
          expect(text, c + " " + o.have).toMatch(/\S.*[.?!»]$/);
    }
    for (const c of structuredChapters) expect(stepOpenings[c].length, c).toBe(introStepsFor(c).length);
  });
  it("keeps the opening short and different in each lesson", () => {
    for (const o of all)
      for (const t of [o.have, o.add, o.change]) expect(t.length, o.where + ": " + t).toBeLessThan(100);
    for (const key of ["add", "change"] as const) {
      const seen = all.map((o) => o[key]);
      expect(seen.filter((t, i) => seen.indexOf(t) !== i)).toEqual([]);
    }
  });
  it("spells every note in the key that sounds", () => {
    const texts = [
      ...all.flatMap((o) => [o.have, o.add, o.change, o.first!]),
      ...Object.values(playTexts).flat(),
      ...["pent", "voice", "original"].flatMap((c) => levelsFor(c).map((_, i) => originalIdea(c, i))),
      ...Object.values(advancedCatalog)
        .flat()
        .flatMap((u) => [u.theory, u.discover, u.practice, u.application]),
    ];
    for (const text of texts)
      for (let delta = 0; delta < 12; delta++)
        expect(localStudy(text, delta), text).not.toMatch(/[{}]|undefined|\|/);
  });
  it("gives intervals and triads one task per stage", () => {
    for (const g of [...thirds, ...triads]) expect(new Set(g.tasks).size, g.title).toBe(3);
  });
  it("moves the notes of a cadence with its key", () => {
    const written = designedCadence("jazz", 0, 1).intention;
    for (let root = 0; root < 12; root++)
      for (let delta = 0; delta < 12; delta++)
        expect(sounding(localStudy(designedCadence("jazz", root, 1).intention, delta))).toEqual(
          sounding(localStudy(written, root + delta)),
        );
  });
  it("explains and proposes a game in every lesson", () => {
    for (const c of chapterOrder)
      unitTitlesFor(c).forEach((_, i) => {
        const u = unitAt(c, i);
        const idea =
          u?.theory ??
          (c === "thirds" ? thirds : c === "triads" ? triads : [])[i]?.concept ??
          originalIdea(c, i);
        expect(idea?.length, c + " " + i).toBeGreaterThan(60);
        if (u?.challenge) expect(u.question && u.answer, c + " " + i).toBeTruthy();
        else if (c !== "original") expect(playTexts[c], c).toBeDefined();
        expect(playFor(c, i).length).toBeGreaterThan(20);
      });
    expect(new Set(stops).size).toBe(3);
  });
});
