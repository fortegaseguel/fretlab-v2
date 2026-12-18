import { it, expect } from "vitest";
import { importer, exporter, Settings } from "@coderline/alphatab";
import { importGuitarPro } from "./importer";
import { studies, expressionStudy, neutral } from "./expression";
import { perform } from "./performance";
import { realize, tuneExample, tunes } from "./guided-material";
import { approaches, insertApproach, varyMelody, type Approach } from "./arrangement";
import repertoire from "./pilot-repertoire.json";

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
it("preserves the melodies, durations and meter of all V1 entries", () => {
  for (const song of repertoire) {
    const notes = song.degrees.map((d) => 60 + [0, 2, 4, 5, 7, 9, 11][(d + 7) % 7] + 12 * Math.floor(d / 7));
    const t = tunes.find(
      (t) => t.notes.join() === notes.join() && t.durations.join() === song.durations.join(),
    );
    expect(t?.meter, song.title).toBe(song.meter);
    const m = realize(tuneExample(t!), 0, 12);
    expect(m.score.events.slice(0, notes.length).map((e) => e.pitch)).toEqual(notes);
    expect(m.score.events.every((e) => e.startTick + e.durationTicks <= m.score.durationTicks)).toBe(true);
  }
});
const original = realize(tuneExample(tunes.find((t) => t.title.startsWith("Himno"))!), 0, 12);
it("inserts four functional options without moving any written attack", () => {
  const before = JSON.stringify(original);
  for (const kind of Object.keys(approaches) as Approach[]) {
    const m = insertApproach(original, 1, kind);
    const [from, h, to] = m.harmony!;
    expect(h.start).toBe(from.end);
    expect(h.end).toBe(to.start);
    expect(h.root).toBe({ secondary: 2, passing: 8, dim: 6, aug: 2 }[kind]);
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
