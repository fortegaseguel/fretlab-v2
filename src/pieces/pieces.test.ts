import { describe, expect, it } from "vitest";
import { advancedStudies } from "../advanced-studies";
import { chapterOrder, finalePieces, unitTitlesFor } from "../course";
import { realize } from "../guided-material";
import { pieces } from "./index";

// Chapter 0 orients and plays short demos; it has no final piece.
const lessons = chapterOrder
  .filter((c) => c !== "welcome")
  .flatMap((chapter) => unitTitlesFor(chapter).map((title, unit) => ({ chapter, unit, title })));
const written = Object.entries(pieces).flatMap(([chapter, list]) =>
  Object.entries(list ?? {}).map(([unit, example]) => ({ chapter, unit: +unit, example })),
);

describe("final pieces", () => {
  it("closes every lesson with a piece of eight bars or more", () => {
    const without = lessons
      .filter(({ chapter, unit }) => {
        const list = finalePieces(chapter, unit);
        return !list.length || list.some(({ example: e }) => e.beats / e.meter < 8);
      })
      .map((l) => `${l.chapter} ${l.unit}: ${l.title}`);
    expect(without).toEqual([]);
  });

  it("belongs to a lesson that exists and has its own title", () => {
    for (const { chapter, unit } of written)
      expect(
        lessons.some((l) => l.chapter === chapter && l.unit === unit),
        chapter + unit,
      ).toBe(true);
    for (const { chapter, unit } of written)
      expect(advancedStudies[chapter]?.[unit], chapter + unit + " ya tenía estudio").toBeUndefined();
    expect(new Set(written.map((p) => p.example.title)).size).toBe(written.length);
  });

  it("lasts 8 to 12 bars, breathes and changes rhythm", () => {
    for (const { chapter, unit, example: e } of written) {
      const at = chapter + " " + unit;
      const bars = e.beats / e.meter;
      expect(bars, at).toBeGreaterThanOrEqual(8);
      expect(bars, at).toBeLessThanOrEqual(12);
      const rhythms = Array.from({ length: bars }, (_, b) =>
        e.attacks
          .filter((a) => a.beat >= b * e.meter - 1e-6 && a.beat < (b + 1) * e.meter - 1e-6)
          .map((a) => (a.beat - b * e.meter).toFixed(2) + "/" + a.duration.toFixed(2))
          .join(),
      );
      const most = Math.max(...rhythms.map((r) => rhythms.filter((x) => x === r).length));
      expect(new Set(rhythms).size, at).toBeGreaterThanOrEqual(3);
      expect(most / bars, at).toBeLessThanOrEqual(0.65);
      expect(
        e.attacks.reduce((sum, a) => sum + a.duration, 0),
        at + " sin silencios",
      ).toBeLessThan(e.beats);
    }
  });

  it("can be played below the thirteenth fret in every key", () => {
    const problems: string[] = [];
    for (const { chapter, unit, example } of written)
      for (let delta = -5; delta <= 6; delta++) {
        const at = `${chapter} ${unit} (${delta})`;
        try {
          const { fingering } = realize(example, 0, 12, {}, delta);
          if (fingering!.revoiced.length) problems.push(at + " cambia la armonía");
          if (!delta && fingering!.adapted) problems.push(at + " necesita adaptarse");
        } catch (error) {
          problems.push(at + " " + (error as Error).message);
        }
      }
    expect(problems).toEqual([]);
  }, 60000);

  it("names its notes so they follow the key", () => {
    for (const { chapter, unit, example } of written)
      for (const text of [example.title, example.intention]) {
        expect(text.replace(/\{[A-G][#b]?\}/g, ""), chapter + unit).not.toMatch(/[{}|?]{2}|[{}|]/);
        expect(text.replace(/\{[A-G][#b]?\}/g, ""), chapter + unit).not.toMatch(/\b[A-G][#b]\b/);
      }
  });
});
