import { describe, expect, it } from "vitest";
import { explainLoan, homes, loans, parallel, sources } from "./borrowing";
import { formulas } from "./harmonic-map";
import { scaleByName } from "./scale-lore";
import { pc } from "./theory";
import { interchange } from "./units/interchange";

describe("modal interchange", () => {
  it("takes each chord from the mode it names, and home does not have it", () => {
    for (const l of loans) {
      const from = scaleByName(l.from)!,
        home = scaleByName(homes[l.home].scale)!;
      const tones = formulas[l.quality].map((n) => pc(n + l.offset));
      for (const n of tones) expect(from.notes, l.id).toContain(n);
      expect(
        tones.some((n) => !home.notes.includes(n)),
        l.id,
      ).toBe(true);
      expect(interchange[l.unit], l.id).toBeDefined();
    }
  });
  it("offers scales that contain the chord, the first one with the notes of its origin", () => {
    for (const l of loans)
      for (let tonic = 0; tonic < 12; tonic++) {
        const e = explainLoan(l, tonic);
        const origin = scaleByName(l.from)!
          .notes.map((n) => pc(n + tonic))
          .sort();
        e.scales.forEach((s, i) => {
          // The seventh of an m6 chord is open, and the altered scale replaces the fifth.
          for (const p of e.pitches.filter((p) => s.name !== "Alterada" || pc(p - e.root) !== 7))
            expect(s.pitches, l.id + " " + s.name).toContain(p);
          if (!i && s.why.startsWith("Tiene las mismas")) expect([...s.pitches].sort(), l.id).toEqual(origin);
        });
        expect(e.changed.length, l.id).toBeGreaterThan(0);
        expect(
          e.context.some((c) => c.loan),
          l.id,
        ).toBe(true);
        for (const text of [e.name, ...e.notes, ...e.context.map((c) => c.name)])
          expect(text, l.id + " " + tonic).not.toMatch(/undefined|♯♯♯|♭♭♭/);
      }
  });
  it("names what changes in C", () => {
    const iv = explainLoan(loans[0], 0);
    expect(iv.name).toBe("Fm6");
    expect(iv.changed.map((c) => c.from + c.to)).toEqual(["AA♭"]);
    const six = explainLoan(
      loans.find((l) => l.id === "bVI")!,
      0,
    );
    expect(six.notes).toEqual(["A♭", "C", "E♭", "G"]);
    expect(parallel(0, "major", "Eólico").changes.map((c) => c.to)).toEqual(["E♭", "A♭", "B♭"]);
    for (const h of ["major", "minor"] as const)
      for (const m of sources[h]) expect(parallel(0, h, m).changes.length, m).toBeGreaterThan(0);
  });
});
