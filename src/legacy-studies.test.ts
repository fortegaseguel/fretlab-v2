import { describe, expect, it } from "vitest";
import { legacyStudies } from "./legacy-studies";
import { studyFor, levelsFor } from "./course";
import { thirds, triads } from "./pilot-guides";
import { realize } from "./guided-material";
import { formulas } from "./harmonic-map";
import { localStudy } from "./workshops";
import { barVoices } from "./components/notation-figures";
import { scoreMeasures } from "./components/score-measures";

describe("complete studies for the V1 chapters", () => {
  it("belong to an existing unit and cover every unit of two chapters", () => {
    const ids = [...levelsFor("pent"), ...levelsFor("voice"), ...thirds, ...triads].map((u) => u.id);
    for (const id of Object.keys(legacyStudies)) expect(ids).toContain(id);
    for (const chapter of ["pent", "voice"])
      levelsFor(chapter).forEach((_, i) => expect(studyFor(chapter, i), chapter + i).toBeDefined());
    expect(studyFor("sevenths", 0)).toBeUndefined();
  });
  it("names transposed notes by their interval", () => {
    expect(localStudy("{F} {G#} {A}", 10)).toBe("E♭ F♯ G");
    expect(localStudy("{F} {G#} {A}", 3)).toBe("A♭ B C");
    expect(localStudy("{F} {G#} {A}", 0)).toBe("F G♯ A");
  });
  for (const [id, e] of Object.entries(legacyStudies))
    it(e.title, () => {
      expect(e.beats).toBe(32);
      for (let delta = 0; delta < 12; delta++) {
        expect(localStudy(e.intention, delta)).not.toMatch(/[{}]|undefined/);
        const m = realize(e, 0, 12, { maxSpan: 3, maxReach: 4 }, delta);
        expect(m.fingering!.revoiced, id + " +" + delta).toEqual([]);
        for (const bar of scoreMeasures(m.score))
          expect(barVoices(m.score.events, bar.start, bar.end)).not.toBeNull();
      }
      // Held notes and struck chords agree with the harmony, colours apart.
      for (const a of e.attacks) {
        const h = e.chords.find((c) => c.start <= a.beat * 480 && a.beat * 480 < c.end)!;
        const tones = formulas[h.quality].map((n) => (n + h.root) % 12);
        if (a.notes.length === 3)
          expect(
            a.notes.every((n) => tones.includes(n % 12)),
            id + " beat " + a.beat,
          ).toBe(true);
        if (a.notes.length < 3 && a.duration >= 2)
          expect(tones.includes(a.notes.at(-1)! % 12), id + " beat " + a.beat).toBe(true);
      }
    });
});
