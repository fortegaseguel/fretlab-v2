import { describe, expect, it } from "vitest";
import { chapterOrder, introStepsFor, unitTitlesFor } from "../course";
import { lessonList, lessons, lessonAt } from "./lessons";
import {
  blocks,
  courseChapters,
  courseOrder,
  entries,
  neighbour,
  recommendedBefore,
  chapterOfLesson,
} from "./sequence";
import { routeLessons, routes } from "./routes";
import { principles, principleFor, reinforcedIn } from "./grammar";
import { record, readProgress, stateOf, tally } from "./progress";
import {
  degreesOf,
  descendingCycle,
  dominantKind,
  fifthChain,
  pathToTonic,
  secondaryDominant,
  thirdRelatives,
} from "./degrees";
import { resourcesFor } from "./scale-context";
import { titleOf } from "./titles";

describe("catálogo de lecciones", () => {
  it("da a cada elemento del repositorio un id estable y único", () => {
    const ids = lessonList.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
    // Every unit and every introductory step of every module is in the catalogue, once.
    const places = chapterOrder.flatMap((c) => [
      ...introStepsFor(c).map((_, step) => lessonAt(c, 0, step)),
      ...unitTitlesFor(c).map((_, unit) => lessonAt(c, unit)),
    ]);
    expect(places.filter((l) => !l)).toHaveLength(0);
    expect(new Set(places.map((l) => l!.id)).size).toBe(lessonList.length);
  });
  it("coloca cada lección en un solo capítulo del curso", () => {
    expect(new Set(courseOrder).size).toBe(courseOrder.length);
    expect([...courseOrder].sort()).toEqual(lessonList.map((l) => l.id).sort());
    for (const c of courseChapters) {
      expect(c.lessons.length, c.id).toBeGreaterThan(0);
      for (const n of c.needs)
        expect(
          courseChapters.some((x) => x.id === n),
          c.id + " → " + n,
        ).toBe(true);
      for (const r of c.revisits ?? []) expect(lessons[r.lesson], r.lesson).toBeDefined();
    }
  });
  it("ordena los bloques del 0 al 7 y empieza por el Capítulo 0", () => {
    expect(blocks.map((b) => b.n)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(courseChapters[0].id).toBe("como-aprender");
    expect(courseOrder[0]).toBe("que-es-fretlab");
    const order = courseChapters.map((c) => c.block);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const b of blocks)
      expect(
        courseChapters.some((c) => c.block === b.n),
        "bloque " + b.n,
      ).toBe(true);
  });
  it("solo recomienda capítulos anteriores", () => {
    const index = (id: string) => courseChapters.findIndex((c) => c.id === id);
    for (const c of courseChapters)
      for (const n of c.needs) expect(index(n), c.id + " necesita " + n).toBeLessThan(index(c.id));
    expect(recommendedBefore("que-es-fretlab")).toEqual([]);
  });
  it("pasa de un capítulo al siguiente sin perder lecciones", () => {
    let id: string | undefined = courseOrder[0],
      n = 0;
    while (id) {
      n++;
      id = neighbour(id, 1);
    }
    expect(n).toBe(courseOrder.length);
    expect(neighbour(courseOrder[0], -1)).toBeUndefined();
  });
  it("explica por qué cambió cada lección que no se conserva tal cual", () => {
    for (const l of lessonList)
      if (l.decision !== "conservar" && l.decision !== "crear")
        expect(l.context?.length ?? 0, l.id).toBeGreaterThan(20);
  });
  it("enlaza solo lecciones que existen desde las entradas y los títulos", () => {
    for (const e of entries) expect(lessons[e.lesson], e.label).toBeDefined();
    for (const id of courseOrder) expect(titleOf(id), id).not.toBe(id);
    const titles = courseOrder.map(titleOf);
    expect(titles.filter((t, i) => titles.indexOf(t) !== i)).toEqual([]);
  });
});

describe("rutas y gramática", () => {
  it("cada ruta atraviesa varios bloques", () => {
    expect(routes).toHaveLength(8);
    for (const r of routes) {
      const list = routeLessons(r.id);
      expect(list.length, r.id).toBeGreaterThan(5);
      expect(new Set(list.map((id) => chapterOfLesson(id)!.block)).size, r.id).toBeGreaterThan(2);
    }
  });
  it("cada principio se presenta en una lección real y se refuerza después", () => {
    expect(principles).toHaveLength(10);
    for (const p of principles) {
      expect(lessons[p.introducedIn], p.id).toBeDefined();
      expect(lessons[p.introducedIn].principles, p.id).toContain(p.id);
      expect(reinforcedIn(p.id).length, p.id).toBeGreaterThan(1);
      for (const t of [p.explain, p.context, p.heard, p.limits]) expect(t.length, p.id).toBeGreaterThan(20);
    }
  });
  it("muestra un solo principio por lección", () => {
    const intro = principles[0];
    expect(principleFor(intro.introducedIn, lessons[intro.introducedIn].principles)?.id).toBe(intro.id);
    expect(principleFor("que-es-fretlab", [])).toBeUndefined();
  });
});

describe("progreso", () => {
  const memory = () => {
    const data: Record<string, string> = {};
    return {
      getItem: (k: string) => data[k] ?? null,
      setItem: (k: string, v: string) => void (data[k] = v),
      removeItem: (k: string) => void delete data[k],
      clear: () => undefined,
      key: () => null,
      length: 0,
    } as Storage;
  };
  it("distingue explorada, practicada, completada y comprobada", () => {
    const s = memory();
    let log = record([], "ivi-puerta", "explored", s);
    expect(stateOf(log, "ivi-puerta")).toBe("explored");
    expect(tally(log, ["ivi-puerta"]).completed).toBe(0);
    log = record(log, "ivi-puerta", "completed", s);
    expect(tally(log, ["ivi-puerta"])).toMatchObject({
      explored: 1,
      practised: 1,
      completed: 1,
      assessed: 0,
    });
    expect(readProgress(s)).toEqual(log);
  });
  it("une lo que escribió otro dispositivo", () => {
    const s = memory();
    s.setItem("fretlab.learn.progress", JSON.stringify(["cadena-quintas@completed"]));
    const log = record([], "ivi-puerta", "explored", s);
    expect(log).toContain("cadena-quintas@completed");
  });
});

describe("grados por quintas", () => {
  const c = degreesOf(0);
  it("nombra los acordes y funciones de la tonalidad", () => {
    expect(c.map((d) => d.chord)).toEqual(["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7♭5"]);
    expect(fifthChain.map((i) => c[i].numeral)).toEqual(["IV", "I", "V", "ii", "vi", "iii", "viiø"]);
    expect(degreesOf(7)[3].chord).toBe("Cmaj7");
    expect(degreesOf(5)[3].chord).toBe("B♭maj7");
  });
  it("tiene una sola quinta disminuida: del IV al VII", () => {
    const kinds = descendingCycle().map((l) => l.kind);
    expect(kinds.filter((k) => k === "disminuida")).toHaveLength(1);
    expect(descendingCycle()[1]).toMatchObject({ from: 3, to: 6, kind: "disminuida" });
  });
  it("vuelve a casa por quintas y distingue dominante real de potencial", () => {
    expect(pathToTonic(6)).toEqual([6, 2, 5, 1, 4, 0]);
    expect(dominantKind(c[4], 0)).toBe("real");
    expect(dominantKind(c[5], c[1].root)).toBe("potencial");
    expect(dominantKind(c[1], c[0].root)).toBe("no");
  });
  it("da el dominante secundario de cada grado y las notas que trae", () => {
    expect(secondaryDominant(1)).toMatchObject({ name: "A7", outside: ["C♯"] });
    expect(secondaryDominant(5)?.name).toBe("E7");
    expect(secondaryDominant(6)).toBeUndefined();
    expect(thirdRelatives(0).map((t) => t.degree.chord)).toEqual(["Em7", "Am7"]);
  });
});

describe("recursos melódicos por acorde", () => {
  it("ordena primero lo diatónico, después lo prestado y al final la tensión", () => {
    const order = { diatónica: 0, préstamo: 1, "tensión deliberada": 2 };
    for (const chord of [
      { root: 2, quality: "m7" as const },
      { root: 7, quality: "7" as const },
      { root: 0, quality: "maj7" as const },
    ]) {
      const list = resourcesFor(chord, { tonic: 0 });
      const ranks = list.map((r) => order[r.fit]);
      expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
      expect(list[0].fit).toBe("diatónica");
      for (const r of list) expect(r.missing).toEqual([]);
    }
  });
  it("no trata igual el dórico y el frigio sobre el ii", () => {
    const ii = resourcesFor({ root: 2, quality: "m7" }, { tonic: 0 });
    expect(ii.find((r) => r.name === "Dórico")?.fit).toBe("diatónica");
    expect(ii.find((r) => r.name === "Frigio")?.fit).toBe("préstamo");
  });
  it("nombra las notas por su grado y señala la nota a evitar", () => {
    const v = resourcesFor({ root: 7, quality: "7" }, { tonic: 0 }, { next: { root: 0, quality: "maj7" } });
    expect(v.find((r) => r.name === "Mixolidio")?.avoid).toEqual(["C"]);
    expect(v.find((r) => r.name === "Lidio dominante")?.outsideKey).toEqual(["C♯"]);
    expect(v.find((r) => r.name === "Mixolidio")?.connects).toContain("F→E");
    const I = resourcesFor({ root: 0, quality: "maj7" }, { tonic: 0 });
    expect(I.find((r) => r.name === "Lidio")?.outsideKey).toEqual(["F♯"]);
  });
});
