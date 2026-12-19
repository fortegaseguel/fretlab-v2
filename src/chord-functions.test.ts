import { describe, expect, it } from "vitest";
import {
  bassUse,
  chordContext,
  oneNoteAway,
  scaleUses,
  voicePath,
  waysIn,
  type Step,
} from "./chord-functions";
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
    expect(of(1).slice(0, 5)).toEqual([
      "ii C mayor D dórico",
      "i D menor D eólico",
      "vi F mayor D eólico",
      "iii B♭ mayor D frigio",
      "iv A menor D dórico",
    ]);
    expect(of(4)).toContain("♭II F♯ mayor G lidio dominante");
    expect(of(4)).toContain("♭VII A mayor G lidio dominante");
    // A minor ninth cannot be the iii: its ninth would leave the key.
    expect(of(1, "ninth").some((x) => x.startsWith("iii"))).toBe(false);
  });
  const names = (path: Step[]) => path.map((c) => c.name).join(" ");
  const chordOf = (scale: string, degree: number, id = "seventh", root = 0) =>
    scaleChords(root, scaleByName(scale)!.notes, sonority(id))[degree];
  const around = (scale: string, root = 0) => scaleByName(scale)!.notes.map((n) => pc(n + root));
  it("shows the key that shares the notes of a mode, and the way home", () => {
    // Cm7 in C dorian is the ii of B♭ major.
    const { places } = chordContext(chordOf("Dórico", 0), sonority("seventh"), around("Dórico"));
    const same = places.filter((p) => p.sameNotes && !p.outside);
    expect(same.map((p) => p.degree + " " + p.key)).toEqual(["ii B♭ mayor", "iv G menor"]);
    expect(names(same[0].path)).toBe("Cm7 F7 B♭maj7");
  });
  it("offers uses outside the scale", () => {
    const outside = (scale: string, degree: number) =>
      chordContext(chordOf(scale, degree), sonority("seventh"), around(scale))
        .places.filter((p) => p.outside)
        .map((p) => [p.outside, p.degree, p.key, names(p.path)].join(" | "));
    expect(outside("Dórico", 0)).toEqual([
      "Prestado | iv | G mayor | Cmaj7 Cm7 Gmaj7",
      "Prestado | v | F mayor | Cm7 F7 B♭maj7",
    ]);
    expect(outside("Jónico", 4)).toEqual([
      "Dominante secundario | V del V | F mayor | G7 C7 Fmaj7",
      "Dominante secundario | V del ii | B♭ mayor | B♭maj7 G7 Cm7 F7",
      "Dominante secundario | V del vi | E♭ mayor | E♭maj7 G7 Cm7",
      "Sustituto | ♭II | F♯ mayor | G♯m7 G7 F♯maj7",
      "Prestado | ♭VII | A mayor | Dm7 G7 Amaj7",
      "Sustituto | ♭VI | B mayor | Bmaj7 G7 F♯7 Bmaj7",
    ]);
  });
  it("leads to a chord from outside and turns it into another", () => {
    expect(waysIn(chordOf("Jónico", 1)).map((w) => names(w.path))).toEqual([
      "A7 Dm7",
      "Em7♭5 A7 Dm7",
      "E♭7 Dm7",
      "C♯°7 Dm7",
    ]);
    const changed = (scale: string, degree: number) =>
      oneNoteAway(chordOf(scale, degree)).map((c) => names(c.path));
    expect(changed("Dórico", 0)).toEqual(["Cm7 C7 Fmaj7", "Cm7 Cm7♭5 F7 B♭m7"]);
    expect(changed("Jónico", 0)).toEqual(["Cmaj7 C7 Fmaj7", "Cmaj7 C♯m7♭5 F♯7 Bm7"]);
    expect(changed("Jónico", 4)).toEqual(["G7 G♯°7 Am7", "G7 Gm7 C7 Fmaj7"]);
    expect(changed("Jónico", 6)).toEqual(["Bm7♭5 B°7 Cm7", "Bm7♭5 G7 Cmaj7"]);
    expect(changed("Menor armónica", 6)).toEqual(["B°7 B♭7 E♭maj7"]);
  });
  it("changes as few notes as it says", () => {
    for (const scale of scaleOptions)
      for (const c of scaleChords(0, scale.notes, sonority("seventh")))
        for (const { what, path } of oneNoteAway(c)) {
          const before = path[0].intervals.map((n) => pc(n + path[0].root)),
            after = path[1].intervals.map((n) => pc(n + path[1].root));
          expect(after.filter((n) => !before.includes(n)).length, c.name + " " + what).toBeLessThanOrEqual(1);
        }
  });
  it("describes every chord of every scale with notes that fit", () => {
    const problems: string[] = [];
    const checked = new Set<string>();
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
            check(!/undefined/.test(JSON.stringify(uses[i]) + uses[i].what + uses[i].when), "use");
            // The rest depends only on the chord: each one is checked once.
            const key = [s.id, c.root, c.name, c.intervals].join(" ");
            if (checked.has(key)) return;
            checked.add(key);
            const { context, places } = chordContext(c, s);
            check(!!context, "context");
            check(
              c.labels.every((l) => !!bassUse(l)),
              "bass",
            );
            check(places.length > 0 || !["triad", "seventh"].includes(s.id), "places");
            // A double accidental only appears when the chord on screen already has it.
            const strange = /♭♭|♯♯/.test(c.name) ? /undefined/ : /undefined|♭♭|♯♯/;
            const open = ["sus4", "quartal"].includes(s.id);
            for (const path of [
              ...places.map((p) => p.path),
              ...(open ? [] : [...waysIn(c), ...oneNoteAway(c)].map((w) => w.path)),
            ]) {
              check(path.some((x) => x.here) && path.every((x) => !!x.intervals), "path");
              check(!strange.test(names(path)), names(path));
              check(
                voicePath(path).every((v) => v.length >= 3 && v[0] >= 40 && v.at(-1)! <= 76),
                "voices " + JSON.stringify(voicePath(path)),
              );
            }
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
