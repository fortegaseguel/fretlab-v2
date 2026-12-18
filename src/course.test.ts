import { describe, expect, it } from "vitest";
import {
  chapterOrder,
  chapterLabels,
  chapterProgress,
  chapterSummaries,
  curriculum,
  goals,
  introStepsFor,
  levelOf,
  levelSummaries,
  stepKey,
  structuredChapters,
  unitKey,
  unitTitlesFor,
} from "./course";
import { stepGuides, localizeStep } from "./lesson-steps";

describe("course structure", () => {
  it("describes every chapter and level shown in the course home", () => {
    for (const c of chapterOrder) {
      expect(chapterLabels[c]).toBeTruthy();
      expect(chapterSummaries[c]).toBeTruthy();
      expect(unitTitlesFor(c).length).toBeGreaterThan(0);
      expect(levelOf(c).index).toBeGreaterThanOrEqual(0);
    }
    for (const l of curriculum) expect(levelSummaries[l.id]).toBeTruthy();
  });

  it("gives each introductory step its own guidance", () => {
    for (const c of structuredChapters) {
      const steps = introStepsFor(c);
      expect(stepGuides[c]).toHaveLength(steps.length);
      for (const g of stepGuides[c]) {
        for (const field of [g.objective, g.explain, g.listen, g.practice, g.next])
          expect(field.length).toBeGreaterThan(10);
      }
    }
    expect(introStepsFor("cadences")).toEqual([]);
  });

  it("counts declared practice for steps and units separately", () => {
    const total = introStepsFor("thirds").length + unitTitlesFor("thirds").length;
    expect(chapterProgress("thirds", [])).toEqual({ completed: 0, total });
    const done = [stepKey("thirds", 0), stepKey("thirds", 1), unitKey("thirds", 0), unitKey("triads", 0)];
    expect(chapterProgress("thirds", done).completed).toBe(3);
    expect(chapterProgress("cadences", done).completed).toBe(0);
  });

  it("points every goal to an existing chapter", () => {
    for (const g of goals) expect(chapterOrder).toContain(g.chapter);
  });

  it("spells step guidance in the sounding key", () => {
    expect(localizeStep("Compara {1}–{b3} y {1}–{3}", 0)).toBe("Compara C–E♭ y C–E");
    expect(localizeStep("Compara {1}–{b3} y {1}–{3}", 5)).toBe("Compara F–A♭ y F–A");
    expect(localizeStep("{2}m7–{5}7–{1}maj7", 10)).toBe("Cm7–F7–B♭maj7");
  });
});
