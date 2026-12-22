import { describe, expect, it } from "vitest";
import { dispositions } from "./chord-library";
import { routeTravel, rungs, scaleTriads, workshop, workshopRoutes } from "./triad-workshop";

const close = dispositions(3).find((d) => d.id === "close")!;
const sets = ["3–2–1", "4–3–2", "5–4–3", "6–5–4"];

describe("triad workshop", () => {
  it("builds the triads of a scale", () => {
    expect(scaleTriads([0, 2, 4, 5, 7, 9, 11]).map(([, q]) => q)).toEqual([
      "major",
      "minor",
      "minor",
      "major",
      "major",
      "minor",
      "dim",
      "major",
    ]);
    expect(scaleTriads([0, 2, 3, 5, 7, 8, 11])[2][1]).toBe("aug");
  });

  it("plays every route on every set, rung and key below fret 15", () => {
    const problems: string[] = [];
    for (const route of workshopRoutes)
      for (const set of sets)
        for (const rung of rungs)
          for (let key = 0; key < 12; key++) {
            const steps = route.chords("major");
            const r = workshop(steps, key, set, rung.id, close.drops, 0, 12);
            const at = `${route.id} ${set} ${rung.id} ${key}`;
            if (r.length !== steps.length) problems.push(at + " incompleto");
            else if (r.some((s) => s.shape.max > 15)) problems.push(at + " muy arriba");
            else if (rung.bass !== undefined && r.some((s) => s.shape.bass !== rung.bass))
              problems.push(at + " otra inversión");
          }
    expect(problems).toEqual([]);
  }, 60000);

  it("moves less when the inversions are combined", () => {
    for (const set of sets)
      for (let key = 0; key < 12; key++) {
        const steps = workshopRoutes[0].chords("major");
        const combined = routeTravel(workshop(steps, key, set, "combine", close.drops, 0, 15));
        for (const rung of rungs.slice(0, 3))
          expect(combined).toBeLessThanOrEqual(
            routeTravel(workshop(steps, key, set, rung.id, close.drops, 0, 15)) + 1e-9,
          );
      }
  });

  it("keeps a common note between neighbours when the cycle combines inversions", () => {
    const r = workshop(workshopRoutes[0].chords("major"), 0, "3–2–1", "combine", close.drops, 0, 15);
    expect(r.slice(1).every((s) => s.held >= 1)).toBe(true);
  });
});
