import { describe, expect, it } from "vitest";
import { chapterOrder, finalePieces, levelsFor, unitAt, unitTitlesFor } from "./course";
import { noteTokens, originalExample, realize } from "./guided-material";
import { pc } from "./theory";
import { offsetTo } from "./tonic";
import { localStudy } from "./workshops";

describe("one key for the whole app", () => {
  it("goes to the chosen key by the shortest way", () => {
    for (let written = 0; written < 12; written++)
      for (let tonic = 0; tonic < 12; tonic++) {
        const offset = offsetTo(tonic, written);
        expect(pc(written + offset)).toBe(tonic);
        expect(Math.abs(offset)).toBeLessThanOrEqual(6);
      }
  });
  it("opens every example and every final piece in C, inside the first frets", () => {
    const far: string[] = [];
    for (const chapter of chapterOrder)
      unitTitlesFor(chapter).forEach((_, u) => {
        const all = [
          ...(unitAt(chapter, u)?.examples ?? []),
          ...finalePieces(chapter, u).map((p) => p.example),
        ];
        for (const e of new Set(all)) {
          const m = realize(e, 0, 12, {}, offsetTo(0, e.root));
          expect(m.root, e.title).toBe(0);
          const last = Math.max(...m.score.events.map((x) => x.fret ?? 0));
          if (last > 14 || m.fingering?.adapted || m.fingering?.revoiced.length)
            far.push(
              [chapter, u, e.title, last, m.fingering?.adapted, m.fingering?.revoiced.length].join(" "),
            );
        }
      });
    expect(far).toEqual([]);
  }, 60000);
  it("moves the notes named by the inherited texts", () => {
    const read = (s: string) => localStudy(noteTokens(s), 3);
    expect(read("Oye F como ♭9 de E7 y sube G♯ → A. Vuelve a Am.")).toBe(
      "Oye A♭ como ♭9 de G7 y sube B → C. Vuelve a Cm.",
    );
    expect(read("Frigio dominante sobre E7(♭9): II–V–I")).toBe("Frigio dominante sobre G7(♭9): II–V–I");
    for (const chapter of ["pent", "voice", "original"])
      for (const level of levelsFor(chapter))
        for (const e of level.examples)
          for (const k of Object.keys(e.variants)) {
            const x = originalExample(level, e, k);
            for (let d = 0; d < 12; d++)
              expect(localStudy(x.title + x.intention, d)).not.toMatch(/[{}]|undefined/);
          }
  });
});
