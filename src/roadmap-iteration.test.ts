import { describe, it, expect } from "vitest";
import { designedCadence } from "./cadence-studies";
import { realize } from "./guided-material";
import { analyzeRoles, noteRole, keyScale } from "./note-roles";
import { editChords } from "./progression-edit";
import { progressionExample, plans } from "./progression-study";
import { realizeLesson, lessonExample, type LessonContext } from "./lesson-transfer";
import { curriculum, chapterOrder, chapterLabels } from "./curriculum";
import { formulas } from "./harmonic-map";
import { pc } from "./theory";
const at = (m: ReturnType<typeof realize>, beat: number) =>
  m.score.events.find((e) => e.startTick === beat * 480)!;
describe("funciones de las notas", () => {
  it("distingue guía, objetivo, tensión, paso y cromatismo con reglas explícitas", () => {
    const jazz = realize(designedCadence("jazz", 0, 0), 0, 12),
      roles = analyzeRoles(jazz.score.events, jazz.harmony!, 0);
    const b = roles.get(at(jazz, 4).id)!;
    expect(b.role).toBe("guide");
    expect(b.degree).toBe("3");
    expect(b.target).toBe(true); // B llega sobre G7
    const c = roles.get(at(jazz, 8).id)!;
    expect(c.role).toBe("root");
    expect(c.target).toBe(true); // C llega sobre Cmaj7
    const nine = realize(designedCadence("jazz", 0, 1), 0, 12);
    const ninth = analyzeRoles(nine.score.events, nine.harmony!, 0).get(at(nine, 3).id)!;
    expect(ninth).toMatchObject({ role: "tension", degree: "9" }); // E sobre Dm7 en tiempo fuerte
    const steps = realize(designedCadence("cadence", 0, 1), 0, 12);
    expect(analyzeRoles(steps.score.events, steps.harmony!, 0).get(at(steps, 1.5).id)!.role).toBe("passing"); // F débil sobre C
    const chrom = realize(designedCadence("cadence", 0, 2), 0, 12);
    expect(analyzeRoles(chrom.score.events, chrom.harmony!, 0).get(at(chrom, 11.5).id)!.role).toBe(
      "chromatic",
    ); // D♯ hacia E
  });
  it("trata la sensible como diatónica en menor y el 11 sobre tercera mayor como nota a evitar", () => {
    const minor = [
      { root: 0, quality: "minor" as const, start: 0, end: 1920, origin: "pedagogical" as const },
    ];
    expect(keyScale(minor, 0)).toContain(11);
    expect(
      noteRole(
        65,
        { root: 0, quality: "major", start: 0, end: 1, origin: "pedagogical" },
        keyScale([], 0),
        true,
      ).role,
    ).toBe("passing");
    expect(
      noteRole(
        62,
        { root: 0, quality: "maj7", start: 0, end: 1, origin: "pedagogical" },
        keyScale([], 0),
        true,
      ),
    ).toMatchObject({ role: "tension", degree: "9" });
  });
});
describe("progresiones modificables", () => {
  it("rearmoniza una frase diseñada sin tocar la melodía y marca la armonía como modificada", () => {
    const e = designedCadence("jazz", 0, 0),
      r = editChords(e, [null, [1, "7"], null, null]);
    expect(r.attacks).toEqual(e.attacks);
    expect(r.chords[1]).toMatchObject({ root: 1, quality: "7", origin: "modified" });
    expect(r.chords[0]).toEqual(e.chords[0]);
    expect(editChords(e, [])).toBe(e);
  });
  it("regenera los recursos sobre la progresión editada en cualquier tonalidad", () => {
    for (const root of [0, 5, 10]) {
      const g = progressionExample("jazz", "guides", root, 0, [null, [1, "7"], null, null]);
      expect(g.chords[1]).toMatchObject({ root: pc(root + 1), quality: "7", origin: "modified" });
      const tones = formulas["7"].map((n) => pc(n + root + 1));
      for (const a of g.attacks.filter((a) => a.beat >= 4 && a.beat < 8))
        for (const n of a.notes) expect(tones).toContain(pc(n));
    }
    expect(plans.jazz.chords[1]).toEqual([7, "7"]); // el plan original no cambia
  });
});
describe("transferencia al Playground con configuración", () => {
  const base: LessonContext = {
    label: "ii–V–I",
    kind: "designed",
    studyId: "jazz",
    seed: 0,
    variant: 1,
    base: designedCadence("jazz", 0, 1),
    edits: [],
    delta: 0,
    register: "auto",
    strings: [1, 2, 3, 4, 5, 6],
    skip: false,
    min: 3,
    max: 8,
  };
  it("reconstruye el mismo ejemplo que la lección", () => {
    const lessonMat = realizeLesson(base),
      guided = realize(designedCadence("jazz", 0, 1), 3, 8, {
        maxSpan: 3,
        stringPolicy: "auto",
        strings: [1, 2, 3, 4, 5, 6],
      });
    expect(lessonMat.score.events.map((e) => e.pitch)).toEqual(guided.score.events.map((e) => e.pitch));
    expect(lessonMat.lesson).toEqual(base);
  });
  it("cambia tonalidad, variante, progresión y región sin reconstruir a mano", () => {
    const original = realizeLesson(base);
    const moved = realizeLesson({ ...base, delta: 5 });
    expect(moved.root).toBe(5);
    expect(moved.score.events.map((e) => pc(e.pitch!))).toEqual(
      original.score.events.map((e) => pc(e.pitch! + 5)),
    );
    expect(lessonExample({ ...base, variant: 2 }).attacks).toEqual(designedCadence("jazz", 0, 2).attacks);
    expect(realizeLesson({ ...base, edits: [null, [1, "7"], null, null] }).harmony![1]).toMatchObject({
      root: 1,
      origin: "modified",
    });
    const region = realizeLesson({ ...base, min: 5, max: 10 });
    for (const e of region.score.events)
      (expect(e.fret!).toBeGreaterThanOrEqual(region.min), expect(e.fret!).toBeLessThanOrEqual(region.max));
  });
});
describe("catálogo en siete niveles", () => {
  it("ubica cada capítulo existente en un solo nivel y enlaza solo capítulos reales", () => {
    expect(curriculum).toHaveLength(7);
    expect(curriculum.map((l) => l.topics.length)).toEqual([7, 7, 10, 7, 8, 9, 6]);
    expect(new Set(chapterOrder).size).toBe(chapterOrder.length);
    expect([...chapterOrder].sort()).toEqual(Object.keys(chapterLabels).sort());
    for (const l of curriculum)
      for (const t of l.topics) {
        if (t.chapter) expect(chapterLabels[t.chapter]).toBeDefined();
        if (t.status === "pending") expect(t.chapter).toBeUndefined();
      }
  });
});
