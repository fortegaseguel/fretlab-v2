import { describe, expect, it } from "vitest";
import { bassUse, chordContext, scaleUses } from "./chord-functions";
import { scaleChords, sonorities } from "./chord-library";
import { scaleById, scaleByName } from "./scale-lore";
import { scaleOptions } from "./scale-foundations";
import { pc } from "./theory";

const sonority = (id: string) => sonorities.find((s) => s.id === id)!;
const roles = (name: string, id = "seventh") => {
  const scale = scaleByName(name)!;
  return scaleUses(0, scale.id, scaleChords(0, scale.notes, sonority(id)), sonority(id)).map((u) => u.role);
};
describe("what a chord is for", () => {
  it("knows the functions of major and minor", () => {
    const [t, s, d] = ["tonic", "subdominant", "dominant"];
    expect(roles("Jónico")).toEqual([t, s, t, s, d, t, d]);
    expect(roles("Eólico")).toEqual([t, s, t, s, d, s, d]);
    expect(roles("Menor armónica")).toEqual([t, s, d, s, d, s, d]);
    expect(roles("Menor melódica")).toEqual([t, s, d, s, d, t, d]);
  });
  it("finds the chords that carry the colour of a mode", () => {
    // D dorian: B is in Em7, G7, Bm7♭5 and Cmaj7.
    expect(roles("Dórico")).toEqual(["tonic", "colour", "support", "colour", "support", "colour", "colour"]);
  });
  it("names the keys where the same chord works", () => {
    const of = (degree: number, id = "seventh") =>
      chordContext(
        scaleChords(0, scaleByName("Jónico")!.notes, sonority(id))[degree],
        sonority(id),
      ).places.map((p) => p.degree + " " + p.key + " " + p.scale);
    expect(of(1)).toEqual([
      "i D menor D eólico",
      "ii C mayor D dórico",
      "iii B♭ mayor D frigio",
      "vi F mayor D eólico",
      "iv A menor D dórico",
    ]);
    expect(of(4)).toContain("♭II F♯ mayor G lidio dominante");
    expect(of(4)).toContain("♭VII A mayor G lidio dominante");
    // A minor ninth cannot be the iii: its ninth would leave the key.
    expect(of(1, "ninth").some((x) => x.startsWith("iii"))).toBe(false);
  });
  it("describes every chord of every scale with notes that fit", () => {
    const problems: string[] = [];
    let seen = 0;
    for (const s of sonorities)
      for (const scale of scaleOptions)
        for (let root = 0; root < 12; root++) {
          const chords = scaleChords(root, scale.notes, s);
          const uses = scaleUses(root, scale.id, chords, s);
          chords.forEach((c, i) => {
            seen++;
            const check = (ok: boolean, what: string) => {
              if (!ok) problems.push([scale.name, root, c.name, s.id, what].join(" "));
            };
            const { context, places } = chordContext(c, s);
            check(!/undefined/.test(JSON.stringify(uses[i]) + uses[i].what + uses[i].when), "use");
            check(!!context, "context");
            check(
              c.labels.every((l) => !!bassUse(l)),
              "bass",
            );
            check(places.length > 0 || !["triad", "seventh"].includes(s.id), "places");
            // A double accidental only appears when the chord on screen already has it.
            const strange = /♭♭|♯♯/.test(c.name) ? /undefined/ : /undefined|♭♭|♯♯/;
            for (const p of places) {
              check(!strange.test(p.key + p.scale + (p.written ?? "")), p.key + " " + p.scale);
              check(
                c.intervals.every((n) => scaleById(p.scaleId).notes.includes(pc(n))),
                p.scale,
              );
            }
          });
        }
    expect(seen).toBe(9 * 21 * 12 * 7);
    expect(problems).toEqual([]);
  });
});
