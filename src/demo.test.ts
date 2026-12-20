import { expect, it } from "vitest";
import { demoRegion, demoSentence, demoTakes } from "./demo";
import { canSwing } from "./interpretation";
import { realize } from "./guided-material";
import { offsetTo } from "./tonic";

it("the demo of the front page fills four bars and can be played in every key", () => {
  for (const { example, says } of demoTakes) {
    expect(example.beats, example.title).toBe(16);
    const last = example.attacks.at(-1)!;
    expect(last.beat + last.duration, example.title).toBeLessThanOrEqual(16);
    for (let tonic = 0; tonic < 12; tonic++) {
      const m = realize(example, ...demoRegion, {}, offsetTo(tonic, example.root));
      expect(m.root).toBe(tonic);
      expect(m.max, example.title + " " + tonic).toBeLessThanOrEqual(13);
      expect(m.fingering!.revoiced, example.title + " " + tonic).toEqual([]);
      expect(m.fingering!.adapted, example.title + " " + tonic).toBeUndefined();
      expect(canSwing(m.score.events), example.title).toBe(true);
      expect(demoSentence(says, m)).not.toMatch(/[{}[\]]|undefined/);
    }
  }
});

it("the sentences name the notes and the chords that are played", () => {
  const inC = (i: number) => demoSentence(demoTakes[i].says, realize(demoTakes[i].example, ...demoRegion));
  expect(inC(0)).toContain("E, C♯, C y B");
  expect(inC(2)).toContain("E♭ empuja hacia E y A♭ aprieta el G7");
});
