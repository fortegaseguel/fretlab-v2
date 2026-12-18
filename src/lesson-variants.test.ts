import { describe, it, expect } from "vitest";
import { harmonize, triad, voiceSequence, voiceDistance, pentSequence } from "./lesson-variants";
import { fingerPhrase } from "./music";
describe("study variants", () => {
  it("combines intervals and single notes", () => {
    const notes = harmonize([[60], [62], [64], [65]], [3, 6, 1, 5]);
    expect(notes).toEqual([[60, 64], [62, 71], [64], [65, 72]]);
    const p = fingerPhrase(notes, 0, 17);
    expect(p).toHaveLength(4);
    p.forEach((v) => expect(new Set(v.map((x) => x.string)).size).toBe(v.length));
  });
  it("harmonizes below the melody", () => {
    expect(harmonize([[60], [64]], [3, 8], "both", "below")).toEqual([
      [60, 57],
      [64, 52],
    ]);
  });
  it("preserves triad inversion bass", () => {
    expect(triad(48, "major", 1)).toEqual([52, 55, 60]);
    expect(triad(48, "minor", 2)).toEqual([55, 60, 63]);
  });
  it("minimizes voice distance while retaining pitch classes", () => {
    const input = [
      [48, 52, 55],
      [53, 57, 60],
      [55, 59, 62],
      [60, 64, 67],
    ];
    const result = voiceSequence(input, "common");
    expect(voiceDistance(result)).toBeLessThanOrEqual(voiceDistance(input));
    result.forEach((v, i) => expect(v.map((n) => n % 12).sort()).toEqual(input[i].map((n) => n % 12).sort()));
  });
  it("changes pentatonic resolution", () => {
    expect(pentSequence([[57], [60], [62]], "resolve", 67)).toEqual([[57], [60], [67]]);
  });
});
