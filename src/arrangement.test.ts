import { describe, expect, it } from "vitest";
import { importer, exporter, Settings } from "@coderline/alphatab";
import { importGuitarPro } from "./importer";
import { studies, expressionStudy, neutral } from "./expression";
import { perform } from "./performance";
import { realize, tuneExample, tunes } from "./guided-material";
import { approaches, insertApproach, varyMelody, type Approach } from "./arrangement";
import { formulas } from "./harmonic-map";
import { songs } from "./songs";
import { repertoire } from "./units/repertoire";

it("reads a binary GP7 score and carries its techniques through to the performance", async () => {
  const tex = new importer.AlphaTexImporter();
  tex.initFromString("5.1{h} 7.1{sl} 9.1{v} 9.1{pm} | 5.1{b (0 4 0)} x.1 7.1{h} 5.1", new Settings());
  const gp = new exporter.Gp7Exporter().export(tex.readScore());
  const [m] = await importGuitarPro(new File([new Uint8Array(gp)], "gestures.gp"));
  const events = m.score.events;
  expect(events.map((e) => e.articulation)).toEqual([
    "normal",
    "hammer-on",
    "slide-up",
    "palm-mute",
    "bend-release",
    "dead",
    "normal",
    "pull-off",
  ]);
  expect(events[0].pitch).toBe(69);
  const g = perform(events, 1 / 480);
  expect(g.length).toBe(5);
  expect(g[0].vibrato).toBeDefined();
  expect(g[1].palmMute).toBe(true);
  expect(g[2].points.map((p) => p.semitones)).toEqual([0, 2, 2, 0]);
  expect(g[3].dead).toBe(true);
  expect(g[4].points.at(-1)?.semitones).toBe(-2);
});
it("changes the audible gesture in all ten A/B studies", () => {
  for (const i of studies.keys()) {
    const events = expressionStudy(i).score.events;
    const a = perform(events.map(neutral), 1 / 480);
    expect(a).toHaveLength(3);
    expect(perform(events, 1 / 480)).not.toEqual(a);
  }
});
describe("repertoire", () => {
  it("has the right length, meter and ending in every piece", () => {
    expect(new Set(songs.map((s) => s.title)).size).toBe(songs.length);
    for (const t of tunes) {
      expect(t.beats % t.meter, t.title).toBe(0);
      const last = t.attacks.at(-1)!;
      expect(last.notes[0] % 12, t.title + " ends on its tonic or third").toBeOneOf([
        t.root,
        (t.root + 4) % 12,
      ]);
      expect(t.chords.at(-1)!.root, t.title).toBe(t.root);
    }
  });
  it("gives each stage something different and never moves the melody", () => {
    for (const u of repertoire) {
      const [tune, , chordal, other] = u.examples;
      const top = (e: typeof tune) => e.attacks.map((a) => [a.notes[0], a.beat, a.duration]);
      // Romance writes its arpeggio out: every beat still opens with the melody.
      if (u.title.startsWith("Romance"))
        expect(
          tune.attacks.every((a) =>
            chordal.attacks.some((b) => b.beat === a.beat && b.notes[0] === a.notes[0]),
          ),
        ).toBe(true);
      else expect(top(chordal)).toEqual(top(tune));
      // Only the round changes its notes: it goes to the parallel minor.
      if (!u.title.startsWith("Frère")) expect(top(other), u.title).toEqual(top(tune));
      const chords = (e: typeof tune) => JSON.stringify(e.chords.map((c) => [c.root, c.quality, c.start]));
      expect(chords(other), u.title).not.toBe(chords(tune));
      if (!u.title.startsWith("Romance"))
        expect(chordal.attacks.filter((a) => a.notes.length > 1).length, u.title).toBeGreaterThan(3);
    }
  });
  it("puts under each long note a chord that accepts it", () => {
    const clash: string[] = [];
    for (const u of repertoire)
      for (const e of [u.examples[0], u.examples[3]])
        for (const a of e.attacks) {
          const h = e.chords.find((c) => c.start <= a.beat * 480 && a.beat * 480 < c.end)!;
          const step = (a.notes[0] - h.root + 120) % 12;
          const tones = formulas[h.quality].map((n) => n % 12);
          if (a.duration < 1.5 || tones.includes(step)) continue;
          // A long note outside the chord must be a ninth, a raised eleventh over a major third or a sixth.
          const major = tones.includes(4);
          if (![2, 9, ...(major ? [6] : [5])].includes(step))
            clash.push(u.title + " · " + e.title + " · compás " + (Math.floor(a.beat / e.meter) + 1));
        }
    expect(clash).toEqual([]);
  });
});
const original = realize(tuneExample(tunes.find((t) => t.title.startsWith("Himno"))!), 0, 12);
it("inserts four functional options without moving any written attack", () => {
  const before = JSON.stringify(original);
  for (const kind of Object.keys(approaches) as Approach[]) {
    const m = insertApproach(original, 1, kind);
    const [from, h, to] = m.harmony!;
    expect(h.start).toBe(from.end);
    expect(h.end).toBe(to.start);
    expect(h.root).toBe({ secondary: 9, passing: 3, dim: 1, aug: 9 }[kind]);
    expect(m.score).toEqual(original.score);
  }
  expect(JSON.stringify(original)).toEqual(before);
});
it("changes rhythmic density inside the region without moving the phrase ending", () => {
  for (const enrich of [true, false]) {
    const m = varyMelody(original, enrich);
    expect(m.score.events.length > original.score.events.length).toBe(enrich);
    expect(m.score.events.at(-1)?.startTick).toBe(original.score.events.at(-1)?.startTick);
    expect(
      m.score.events.every(
        (e) => m.tuning[e.string!] + e.fret! === e.pitch && e.fret! >= m.min && e.fret! <= m.max,
      ),
    ).toBe(true);
    expect(m.score.durationTicks).toBe(original.score.durationTicks);
  }
});

it("repicks a shift slide and sustains a legato slide", async () => {
  const tex = new importer.AlphaTexImporter();
  tex.initFromString("5.1{ss} 7.1 9.1{sl} 7.1", new Settings());
  const bytes = new exporter.Gp7Exporter().export(tex.readScore());
  const [m] = await importGuitarPro(new File([new Uint8Array(bytes)], "slides.gp"));
  const g = perform(m.score.events, 1 / 480);
  expect(g.map((x) => x.pitch)).toEqual([69, 71, 73]);
  expect(g[0].points.at(-1)?.semitones).toBe(2);
  expect(g[2].points.at(-1)?.semitones).toBe(-2);
});
