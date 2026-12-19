import { describe, expect, it } from "vitest";
import { realize } from "./guided-material";
import { formulas } from "./harmonic-map";
import {
  grounds,
  inventory,
  layerExample,
  neckStrings,
  pool,
  shape,
  tabStrings,
  zones,
  type Size,
} from "./layers";
import { pc } from "./theory";
import { layerLessons } from "./units/layers";

const policy = { maxSpan: 3, maxReach: 4, strings: tabStrings };
const all = layerLessons.flatMap((l) => l.exercises);
const sizes: Size[] = [1, 2, 3];
describe("harmony in layers", () => {
  it("covers the octave with five different zones", () => {
    for (let tonic = 0; tonic < 12; tonic++) {
      const list = zones(tonic);
      expect(new Set(list.map((z) => z.start)).size).toBe(5);
      const frets = new Set(list.flatMap((z) => [0, 1, 2, 3, 4].map((i) => (z.start + i) % 12)));
      expect(frets.size).toBe(12);
    }
  });
  it("adds notes without moving the known ones", () => {
    for (const g of grounds)
      for (const [n, quality] of g.chords)
        for (let start = 0; start < 12; start++) {
          const chord = { root: pc(g.root + n), quality };
          const s = shape(chord, start);
          expect(s.map((p) => pc(p - chord.root))).toEqual(formulas[quality].slice(0, 3));
          for (const size of sizes)
            expect(pool(chord, size, start)).toEqual(expect.arrayContaining(s.slice(0, size)));
        }
  });
  it("plays every exercise inside its layer, zone and strings, in every key", () => {
    for (const x of all)
      for (const g of grounds)
        for (let delta = 0; delta < 12; delta++)
          for (let zone = 0; zone < 5; zone++)
            for (const size of sizes) {
              const where = [x.title, g.id, delta, zone, size].join(" / ");
              const z = zones(pc(g.root + delta))[zone];
              const m = realize(
                layerExample(x, { ground: g.id, zone, size, delta }),
                z.start,
                z.end,
                policy,
                delta,
                0,
              );
              expect([m.min, m.max], where).toEqual([z.start, z.end]);
              expect(m.score.durationTicks).toBe(7680);
              for (const e of m.score.events) {
                expect(neckStrings, where).toContain(e.string);
                expect(e.pitch).toBe(m.tuning[e.string!] + e.fret!);
                expect(e.startTick + e.durationTicks).toBeLessThanOrEqual(7680);
                const bar = Math.floor(e.startTick / 1920);
                const tones = [bar - 1, bar, bar + 1].flatMap((b) => {
                  const h = m.harmony![b];
                  const near = b === bar || (x.kind === "written" && /[<>]/.test(x.music));
                  return h && near ? formulas[h.quality].slice(0, size).map((n) => pc(n + h.root)) : [];
                });
                // Only the ornaments of the thread leave the layer, and they are short.
                if (x.kind !== "thread" || e.durationTicks > 240)
                  expect(tones, where).toContain(pc(e.pitch!));
              }
            }
  }, 240000);
  it("links chords by the nearest note and lets the student choose the thread", () => {
    const thread = layerLessons[6].exercises[0];
    for (const g of grounds)
      for (let zone = 0; zone < 5; zone++) {
        const notes = layerExample(thread, { ground: g.id, zone, size: 3, delta: 0 }).attacks.map(
          (a) => a.notes[0],
        );
        notes.slice(1).forEach((n, i) => expect(Math.abs(n - notes[i])).toBeLessThanOrEqual(4));
        const thirds = layerExample(thread, { ground: g.id, zone, size: 3, delta: 0, thread: [1, 1, 1, 1] });
        thirds.attacks.forEach((a, i) =>
          expect(pc(a.notes[0] - g.root - g.chords[i][0])).toBe(formulas[g.chords[i][1]][1]),
        );
      }
  });
  it("writes complete bars", () => {
    const beats: Record<string, number> = { w: 4, "h.": 3, h: 2, "q.": 1.5, q: 1, e: 0.5 };
    for (const x of all) {
      if (x.kind === "thread") continue;
      for (const bar of (x.kind === "written" ? x.music : x.rhythm).split(";")) {
        // Every bar writes its first value: a missing one would be read as a quarter note.
        expect(bar.trim(), x.title).toMatch(/^\S+:/);
        let value = 0;
        const total = bar
          .trim()
          .split(/\s+/)
          .reduce((sum, t) => sum + (value = beats[t.split(":")[1]] ?? value), 0);
        expect(total, x.title).toBe(4);
      }
    }
  });
  it("asks upwards and answers downwards in any zone", () => {
    const x = layerLessons[3].exercises[0];
    for (const g of grounds)
      for (let zone = 0; zone < 5; zone++) {
        const n = layerExample(x, { ground: g.id, zone, size: 2, delta: 0 }).attacks.map((a) => a.notes[0]);
        expect(n[1]).toBeGreaterThan(n[0]);
        expect(n[3]).toBeLessThan(n[2]);
      }
  });
  it("names the notes in the key of the ground", () => {
    expect(inventory({ ground: "minor", delta: 0 })[0].notes.map((n) => n.note)).toEqual(["B", "D", "F"]);
    expect(inventory({ ground: "blues", delta: 0 })[1]).toMatchObject({ name: "E♭7" });
    expect(inventory({ ground: "blues", delta: 0 })[1].notes.map((n) => n.note)).toEqual(["E♭", "G", "B♭"]);
  });
});
