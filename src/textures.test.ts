import { describe, expect, it } from "vitest";
import { extendExample, realizeVoiced, tuneExample, tunes, realize } from "./guided-material";
import { applyTexture, melodyOf, playableWith, textureLadder, type TextureId } from "./textures";

const himno = extendExample(tuneExample(tunes.find((t) => t.title.startsWith("Himno"))!));
const greensleeves = extendExample(tuneExample(tunes.find((t) => t.title.startsWith("Greensleeves"))!));
const fits = playableWith({});
const pc = (n: number) => ((n % 12) + 12) % 12;
const chordAt = (beat: number, e = himno) =>
  e.chords.find((h) => h.start <= beat * 480 && h.end > beat * 480)!;

describe("textures", () => {
  it("keeps the melody intact and on top in every texture", () => {
    const melody = melodyOf(himno);
    for (const t of textureLadder) {
      const { notes } = applyTexture(himno, t, undefined, fits);
      const top = notes.filter((n) => n.voice === "melody");
      expect(top.map((n) => [n.pitch, n.start, n.dur])).toEqual(melody.map((n) => [n.pitch, n.start, n.dur]));
      for (const n of notes.filter((n) => n.voice !== "melody")) {
        const above = top.filter((m) => m.start <= n.start + 1e-6 && m.start + m.dur > n.start + 1e-6);
        for (const m of above) expect(n.pitch).toBeLessThan(m.pitch);
      }
    }
  });
  it("second voice follows the melody rhythm a third or sixth below, diatonic to G", () => {
    const { notes } = applyTexture(himno, "second", undefined, fits);
    const second = notes.filter((n) => n.voice === "second");
    const melody = notes.filter((n) => n.voice === "melody");
    expect(second.length).toBe(melody.length);
    second.forEach((n, i) => {
      expect([3, 4, 8, 9]).toContain(melody[i].pitch - n.pitch);
      expect([7, 9, 11, 0, 2, 4, 6]).toContain(pc(n.pitch));
    });
  });
  it("bass plays the chord root under each chord and stays low", () => {
    const { notes } = applyTexture(himno, "bass", undefined, fits);
    const bass = notes.filter((n) => n.voice === "bass");
    expect(bass.length).toBeGreaterThanOrEqual(8);
    for (const b of bass) {
      expect(pc(b.pitch)).toBe(pc(chordAt(b.start).root));
      expect(b.pitch).toBeLessThan(55);
      // never crosses a bar line, so the score can write it without ties
      expect(Math.floor(b.start / 4)).toBe(Math.floor((b.start + b.dur - 1e-6) / 4));
    }
  });
  it("three voices add a guide tone of the chord between bass and melody", () => {
    const { notes } = applyTexture(himno, "three", undefined, fits);
    const inner = notes.filter((n) => n.voice === "inner");
    expect(inner.length).toBeGreaterThan(0);
    for (const n of inner) {
      const h = chordAt(n.start);
      const third = h.quality === "minor" ? 3 : 4;
      expect([pc(h.root + third), pc(h.root + 10), pc(h.root + 7), pc(h.root)]).toContain(pc(n.pitch));
    }
  });
  it("chord melody uses only chord tones under the melody and every texture is fingerable", () => {
    for (const e of [himno, greensleeves])
      for (const t of ["second", "bass", "three", "full"] as TextureId[]) {
        const { notes, report } = applyTexture(e, t, undefined, fits);
        if (t === "full")
          for (const n of notes.filter((n) => n.voice === "inner")) {
            const h = chordAt(n.start, e);
            const formula = h.quality === "minor" ? [0, 3, 7] : h.quality === "7" ? [0, 4, 7, 10] : [0, 4, 7];
            expect(formula.map((x) => pc(h.root + x))).toContain(pc(n.pitch));
          }
        const started = performance.now();
        const r = realizeVoiced(e, notes, 0, 4, { maxSpan: 3 });
        expect(performance.now() - started).toBeLessThan(4000);
        const events = r.material.score.events;
        expect(events.every((x) => x.fret !== undefined && x.string !== undefined)).toBe(true);
        // at each instant every sounding note sits on its own string
        for (const ev of events) {
          const at = events.filter(
            (o) => o.startTick <= ev.startTick && o.startTick + o.durationTicks > ev.startTick,
          );
          expect(new Set(at.map((o) => o.string)).size).toBe(at.length);
        }
        expect(Array.isArray(report)).toBe(true);
      }
  });
  it("E minor tune harmonizes with E natural minor and the B7 leading tone", () => {
    const { notes } = applyTexture(greensleeves, "second", undefined, fits);
    for (const n of notes.filter((n) => n.voice === "second")) {
      const h = chordAt(n.start, greensleeves);
      const allowed = [4, 6, 7, 9, 11, 0, 2, ...(pc(h.root) === 11 ? [3] : [])];
      expect(allowed).toContain(pc(n.pitch));
    }
  });
  it("original texture reproduces the plain realization", () => {
    const { notes } = applyTexture(himno, "original");
    expect(notes.length).toBe(realize(himno, 0, 4).score.events.length);
  });
  it("accompaniment waits for the downbeat after a pickup", () => {
    const { notes } = applyTexture(greensleeves, "three", undefined, fits);
    const first = Math.min(...notes.filter((n) => n.voice !== "melody").map((n) => n.start));
    expect(first).toBe(3);
  });
});

import { chordName, spellIn } from "./harmonic-map";
describe("enharmonic spelling by key", () => {
  it("names chord roots from the key", () => {
    const h = (root: number, quality: "major" | "minor" | "7") =>
      ({ root, quality, start: 0, end: 1, origin: "pedagogical" }) as const;
    expect(chordName(h(10, "major"), 5)).toBe("B♭");
    expect(chordName(h(1, "7"), 6)).toBe("C♯7");
    expect(chordName(h(8, "major"), 9)).toBe("G♯");
    expect(chordName(h(8, "major"), 0)).toBe("A♭");
    expect(spellIn(3, 4)).toBe("D♯");
    expect(chordName(h(10, "major"))).toBe(chordName(h(10, "major"), undefined));
  });
});
