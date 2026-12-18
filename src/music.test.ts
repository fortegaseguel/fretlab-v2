import { describe, it, expect } from "vitest";
import { harmony, position } from "./music";
describe("armonía diatónica", () => {
  it("terceras mayores y menores", () => {
    expect(harmony(60, 3)).toBe(64);
    expect(harmony(62, 3)).toBe(65);
  });
  it("sextas cruzan octavas", () => {
    expect(harmony(67, 6)).toBe(76);
  });
  it("posiciones válidas", () => {
    expect(position(64)).toEqual({ string: 1, fret: 0 });
  });
});
import { fingerPhrase, melody, voicings } from "./music";
describe("digitación conjunta", () => {
  for (const degree of [3, 6] as const)
    it("intervalos de " + degree, () => {
      const notes = melody.map((n) => [n, harmony(n, degree)]);
      const path = fingerPhrase(notes);
      expect(path).toHaveLength(notes.length);
      path.forEach((v, i) => {
        expect(new Set(v.map((p) => p.string)).size).toBe(2);
        v.forEach((p, j) => {
          expect([64, 59, 55, 50, 45, 40][p.string - 1] + p.fret).toBe(notes[i][j]);
          expect(p.fret).toBeLessThanOrEqual(12);
        });
        const f = v.map((p) => p.fret).filter((x) => x > 0);
        if (f.length > 1) expect(Math.max(...f) - Math.min(...f)).toBeLessThanOrEqual(4);
      });
    });
  it("no inventa posiciones imposibles", () => expect(voicings([76, 77], 0, 12)).toEqual([]));
});

import { handSpan } from "./music";
describe("posiciones compactas", () => {
  it("prefiere saltar cuerda a estirar una sexta", () => {
    const p = fingerPhrase([[60, 69]], 3, 12)[0];
    expect(handSpan(p)).toBeLessThanOrEqual(1);
    expect(Math.abs(p[0].string - p[1].string)).toBe(2);
  });
  it("limita la extensión por defecto", () => {
    const p = fingerPhrase(melody.map((n) => [n, harmony(n, 6)]));
    expect(p).toHaveLength(melody.length);
    expect(Math.max(...p.map(handSpan))).toBeLessThanOrEqual(2);
  });
  it("permite excluir cuerdas al aire", () => {
    expect(voicings([64], 0, 12, { allowOpen: false }).every((v) => v[0].fret > 0)).toBe(true);
  });
});
