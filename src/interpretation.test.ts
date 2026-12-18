import { describe, expect, it } from "vitest";
import { interpret, swing, swung, unswung, canSwing } from "./interpretation";
import { compVoicings } from "./voicing";
import { formulas } from "./harmonic-map";
import { realize, tunes, tuneExample } from "./guided-material";
import { advancedCatalog } from "./advanced-catalog";
import { workshops } from "./workshops";
import { masterworks } from "./masterworks";
import { scoreMeasures } from "./components/score-measures";
import { barVoices, staffKey } from "./components/notation-figures";
import { backingEvents } from "./style-backing";

const catalog = [
  ...Object.values({ ...advancedCatalog, ...workshops }).flatMap((units) =>
    units.flatMap((u) => u.examples ?? []),
  ),
  ...tunes.map(tuneExample),
].flatMap((e) => {
  try {
    return [realize(e, 0, 12, { strings: e.suggestedStrings })];
  } catch {
    return [];
  }
});
const read = (m: (typeof catalog)[number]) =>
  interpret(m.score.events, scoreMeasures(m.score), m.harmony!, m.root);

describe("interpretation", () => {
  it("covers the catalogue", () => expect(catalog.length).toBeGreaterThan(100));
  it("never alters pitch, rhythm, string or fret", () => {
    const core = (e: any) => [e.id, e.pitch, e.startTick, e.durationTicks, e.string, e.fret];
    for (const m of catalog) expect(read(m).events.map(core)).toEqual(m.score.events.map(core));
  });
  it("joins only consecutive fretted notes on one string, in the right direction", () => {
    let joined = 0;
    for (const m of catalog) {
      const events = read(m).events;
      for (const e of events) {
        if (!/^(hammer-on|pull-off|slide-)/.test(e.articulation ?? "")) continue;
        joined++;
        const p = events.find((x) => x.startTick + x.durationTicks === e.startTick && x.string === e.string)!;
        expect(p).toBeDefined();
        const up = e.articulation === "hammer-on" || e.articulation === "slide-up";
        expect(up ? e.fret! > p.fret! : e.fret! < p.fret!).toBe(true);
        if (e.articulation!.startsWith("slide")) expect(Math.min(e.fret!, p.fret!)).toBeGreaterThan(0);
      }
      for (const e of events) if (e.vibrato) expect(e.fret).toBeGreaterThan(0);
    }
    expect(joined).toBeGreaterThan(50);
  });
  it("swings eighths, leaves triplets alone and returns to the written position", () => {
    const beats = new Set([0, 1]);
    expect([0, 240, 480, 720, 1120].map((t) => swung(t, beats))).toEqual([0, 320, 480, 800, 1120]);
    for (let t = 0; t < 1920; t += 60) expect(unswung(swung(t, beats), beats)).toBeCloseTo(t);
    const blues = catalog.find((m) => m.title.startsWith("Blues de doce"))!;
    expect(canSwing(blues.score.events)).toBe(true);
    const played = swing(blues.score.events);
    expect(played.every((e) => e.durationTicks > 0)).toBe(true);
    const funk = catalog.find((m) => m.title === "Dórico en semicorcheas")!;
    expect(canSwing(funk.score.events)).toBe(false);
  });
  it("plays the advanced studies in every key without changing the written voicings", () => {
    for (const e of Object.values(masterworks).flat())
      for (let d = 0; d < 12; d++) {
        const m = realize(e, 0, 12, { maxSpan: 3, maxReach: 4 }, d);
        expect(m.fingering!.revoiced, e.title + " +" + d).toEqual([]);
        expect(m.score.tempo[0].bpm).toBe(e.tempo);
      }
  });
});

describe("backing", () => {
  it("voices ii–V–I with small motion and complete colours", () => {
    const chords = [
      { root: 2, intervals: formulas.m7 },
      { root: 7, intervals: formulas["7"] },
      { root: 0, intervals: formulas.maj7 },
    ];
    const v = compVoicings(chords);
    v.forEach((notes, i) =>
      expect(new Set(notes.map((n) => n % 12))).toEqual(
        new Set(chords[i].intervals.slice(1).map((n) => (chords[i].root + n) % 12)),
      ),
    );
    for (let i = 1; i < v.length; i++)
      v[i].forEach((n) => expect(Math.min(...v[i - 1].map((p) => Math.abs(p - n)))).toBeLessThanOrEqual(2));
  });
  it("leads the walking bass to the next root by a semitone", () => {
    const bass = backingEvents([{ root: 2, intervals: formulas.m7, duration: 4, next: 7 }], "swing").filter(
      (e) => e.track === "bass",
    );
    expect(Math.abs(bass.at(-1)!.pitch! - 43)).toBe(1);
  });
});

describe("notation", () => {
  const at = (startTick: number, durationTicks: number, pitch = 60) =>
    ({ id: "" + startTick, track: "lead", pitch, startTick, durationTicks, velocity: 90 }) as const;
  it("fills every catalogue bar exactly", () => {
    for (const m of catalog)
      for (const bar of scoreMeasures(m.score)) {
        const voices = barVoices(m.score.events, bar.start, bar.end);
        expect(voices, m.title).not.toBeNull();
        for (const v of voices!) expect(v.reduce((s, f) => s + f.ticks, 0)).toBe(bar.end - bar.start);
      }
  });
  it("ties across the bar line and writes triplets and rests", () => {
    const e = [at(1440, 960)];
    expect(barVoices(e, 0, 1920)![0].at(-1)).toMatchObject({ ticks: 480, tieNext: true });
    expect(barVoices(e, 1920, 3840)![0][0]).toMatchObject({ ticks: 480, onset: 1440 });
    const t = barVoices([at(0, 160), at(160, 160), at(320, 160)], 0, 1920)![0];
    expect(t.slice(0, 3).every((f) => f.triplet)).toBe(true);
    expect(t.slice(3).every((f) => !f.pitches)).toBe(true);
  });
  it("spells by key, one octave above sound", () => {
    expect(staffKey(60, 0)).toBe("c/5");
    expect(staffKey(58, 5)).toBe("bb/4");
    expect(staffKey(66, 7)).toBe("f#/5");
    // The third of F#7 is A#, even in A major.
    expect(staffKey(58, 9, { root: 6, quality: "7b9", start: 0, end: 1920, origin: "written" })).toBe("a#/4");
  });
});
