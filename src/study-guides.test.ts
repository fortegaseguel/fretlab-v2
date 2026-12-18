import { describe, expect, it } from "vitest";
import { comparison, excerptMaterial, excerptOf } from "./advanced-guides";
import { advancedStudies } from "./advanced-studies";
import { legacyStudies } from "./legacy-studies";
import { studyGuides } from "./study-guides";
import { plain, realize } from "./guided-material";
import { formulas } from "./harmonic-map";
import { masterworks, pitchClass } from "./masterworks";
import { localStudy } from "./workshops";
import { barVoices } from "./components/notation-figures";
import { scoreMeasures } from "./components/score-measures";
import type { Example } from "./guided-material";

const policy = { maxSpan: 3, maxReach: 4 };
const studies = [
  ...Object.values(advancedStudies).flat(),
  ...Object.values(legacyStudies),
  ...Object.values(masterworks).flat(),
];
const sounding = (e: Example) => [
  ...plain(e).attacks.flatMap((a) => a.notes.map((n) => n % 12)),
  ...e.chords.flatMap((c) => formulas[c.quality].map((n) => (n + c.root) % 12)),
];
const signature = (e: Example) =>
  JSON.stringify([
    e.attacks.map((a) => [a.notes, a.beat, a.duration]),
    e.chords.map((c) => [c.root, c.quality]),
  ]);

describe("guided reading of the complete studies", () => {
  it("covers every study and nothing else", () => {
    expect(Object.keys(studyGuides).sort()).toEqual(studies.map((s) => s.title).sort());
  });
  for (const study of studies)
    describe(study.title, () => {
      const whole = realize(study, 0, 12, policy);
      studyGuides[study.title]!.forEach((p) =>
        it(p.title, () => {
          expect(p.to * study.meter).toBeLessThanOrEqual(study.beats);
          const taken = excerptOf(study, p),
            simple = comparison(study, p.simple),
            other = comparison(study, p.other);
          expect(new Set([taken, simple, other].map(signature)).size).toBe(3);
          // The text only names notes that can be heard or belong to the chords on screen.
          const heard = new Set([
            ...sounding(taken),
            ...sounding(simple),
            ...sounding(other),
            ...sounding(excerptOf(study, { ...p, from: Math.max(1, p.from - 2) })),
            study.root,
          ]);
          const text = [p.idea, p.listen, p.yours, p.simple.label, p.other.label].join(" ");
          for (const [, note] of text.matchAll(/\{([^}]+)\}/g))
            expect(heard.has(pitchClass(note)), p.title + " · " + note).toBe(true);
          const cut = excerptMaterial(whole, p);
          expect(cut.score.events.length).toBe(taken.attacks.flatMap((a) => a.notes).length);
          const frets = cut.score.events.map((e) => e.fret!);
          for (let delta = 0; delta < 12; delta++) {
            expect(localStudy(text, delta)).not.toMatch(/[{}]|undefined/);
            for (const e of [simple, other]) {
              const m = realize(
                e,
                Math.min(...frets),
                Math.max(...frets),
                { ...policy, keepVoicing: true },
                delta,
              );
              expect(m.fingering!.revoiced, e.title + " +" + delta).toEqual([]);
              if (!delta) expect(m.fingering!.adapted, e.title).toBeUndefined();
              for (const bar of scoreMeasures(m.score))
                expect(barVoices(m.score.events, bar.start, bar.end), e.title).not.toBeNull();
            }
          }
        }),
      );
    });
});
