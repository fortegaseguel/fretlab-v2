import { describe, expect, it } from "vitest";
import { chooseSample } from "./clean-audio";
type Take = { midi: number; url: string; soft?: boolean };
const manifest = import.meta.glob("../public/audio/manifest.json", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const { instruments } = JSON.parse(Object.values(manifest)[0]) as {
  instruments: Record<string, { samples: Take[] }>;
};
describe("recorded guitars", () => {
  it("stays close to a real recording on the whole neck", () => {
    for (const bank of ["electric", "nylon"])
      for (let pitch = 38; pitch <= 88; pitch++)
        for (const gentle of [true, false]) {
          const { midi } = chooseSample(instruments[bank].samples, pitch, 0, gentle)!;
          expect(Math.abs(midi - pitch), bank + pitch).toBeLessThanOrEqual(pitch > 84 ? 4 : 3);
        }
  });
  it("alternates takes and tells a gentle pluck from a firm one", () => {
    const pick = (pluck: number, gentle: boolean) =>
      chooseSample(instruments.electric.samples, 52, pluck, gentle)!;
    expect(pick(0, false).url).not.toBe(pick(1, false).url);
    expect(pick(0, true).soft).toBe(true);
    expect(pick(0, false).soft).toBeUndefined();
  });
});
