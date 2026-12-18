import { describe, expect, it } from "vitest";
import { advancedCatalog } from "./advanced-catalog";
import { addColor, colorResources } from "./color";
import { compose } from "./advanced-studies";
import { realize } from "./guided-material";
import { formulas } from "./harmonic-map";
const spoken = (text: string) => compose("x", "x", { key: "C", style: "pop", tempo: 80 }, text);
const line = (e: ReturnType<typeof spoken>) =>
  e.attacks.map((a) => a.notes.join("+") + "@" + a.beat + ":" + a.duration);
describe("colour added to an exercise", () => {
  const phrase = spoken("C | C4:q D4:q E4:h\nG | G4:h B4:h");
  it("fills a whole tone that arrives at a chord tone", () => {
    expect(line(addColor(phrase, "passing").example)).toEqual([
      "60@0:1",
      "62@1:0.5",
      "63@1.5:0.5",
      "64@2:2",
      "67@4:2",
      "71@6:2",
    ]);
  });
  it("approaches and surrounds an arrival without moving it", () => {
    const approach = addColor(phrase, "approach").example;
    expect(line(approach)).toContain("66@3.5:0.5");
    // The arrival keeps its beat and lends time to the next approach.
    expect(line(approach)).toContain("67@4:1.5");
    const around = line(addColor(phrase, "enclosure").example);
    expect(around.slice(-3)).toEqual(["72@5:0.5", "70@5.5:0.5", "71@6:2"]);
  });
  it("puts a diminished chord a semitone below the next root", () => {
    const { example, added } = addColor(spoken("C | C4+E4+G4:w\nDm7 | D4+F4+A4:w"), "dim");
    expect(added).toBe(1);
    expect(example.chords.map((h) => [h.root, h.quality, h.start])).toEqual([
      [0, "major", 0],
      [1, "dim7", 960],
      [2, "m7", 1920],
    ]);
    expect(example.attacks[1]).toMatchObject({ notes: [61, 64, 67], beat: 2, duration: 2 });
  });
  it("keeps every example of the course in time and playable", () => {
    const counts: Record<string, number> = {};
    for (const units of Object.values(advancedCatalog))
      for (const u of units)
        for (const e of u.examples)
          for (const [kind] of colorResources) {
            const { example, added } = addColor(e, kind);
            counts[kind] = (counts[kind] ?? 0) + (added ? 1 : 0);
            const total = (x: typeof e) => x.attacks.reduce((n, a) => n + a.duration, 0);
            if (kind === "dim" || kind === "none") expect(total(example)).toBeCloseTo(total(e), 5);
            example.attacks.forEach((a, i) => {
              expect(a.duration).toBeGreaterThan(0.1);
              const next = example.attacks[i + 1];
              if (next && i && kind !== "dim" && kind !== "none" && added)
                expect(next.beat).toBeGreaterThanOrEqual(a.beat);
            });
            expect(example.chords.at(-1)!.end).toBe(e.chords.at(-1)!.end);
            for (const h of example.chords.filter(
              (c) =>
                !e.chords.some((o) => o.root === c.root && o.quality === c.quality && o.start === c.start),
            ))
              for (const a of example.attacks.filter(
                (a) => a.beat * 480 >= h.start - 1 && a.beat * 480 < h.end - 1,
              ))
                for (const n of a.notes)
                  expect(formulas[h.quality].map((x) => (x + h.root) % 12)).toContain(n % 12);
            if (added) expect(realize(example, 0, 12, {}, 5).score.events.length).toBeGreaterThan(0);
          }
    for (const [kind] of colorResources) if (kind !== "none") expect(counts[kind], kind).toBeGreaterThan(80);
  }, 120000);
});
