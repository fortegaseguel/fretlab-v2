import { describe, it, expect } from "vitest";
import { advancedCatalog } from "./advanced-catalog";
import { extendExample, realize } from "./guided-material";
describe("advanced catalog", () => {
  for (const [chapter, units] of Object.entries(advancedCatalog)) {
    for (const u of units) {
      it(chapter + ": " + u.title, () => {
        expect(u.examples.length).toBeGreaterThanOrEqual(2);
        for (const e of u.examples) {
          expect(e.beats).toBeGreaterThanOrEqual(e.meter * 4);
          expect(e.attacks.every((a) => a.beat + a.duration <= e.beats + 1e-6)).toBe(true);
          expect(e.chords.at(-1)?.end).toBe(e.beats * 480);
          expect(extendExample(e)).toBe(e);
        }
      });
    }
  }
});
