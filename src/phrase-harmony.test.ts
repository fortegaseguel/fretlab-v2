import { expect, it } from "vitest";
import { phraseHarmony } from "./phrase-harmony";
import type { MusicalEvent } from "./components/model";
import type { HarmonySpan } from "./harmonic-map";
const chord: HarmonySpan = { start: 480, end: 960, root: 7, quality: "7", origin: "pedagogical" };
function lead(pitch: number, startTick = 480, durationTicks = 480): MusicalEvent {
  return { pitch, startTick, durationTicks, id: String(pitch), velocity: 80, track: "lead" };
}

it("separa dos apariciones de G7 e incluye la nota sostenida sobre el cambio", () => {
  const events = [lead(60, 0, 480), lead(61, 240), lead(69), lead(64), lead(68, 960)];
  const a = phraseHarmony(events, chord, 0);
  expect(a.played.map((n) => n.midi)).toEqual([61, 69, 64]);
  expect(a.matches.map((o) => o.mode)).toEqual(["Lidio dominante"]);
  expect(a.target?.midi).toBe(62);
  const b = phraseHarmony(events, { ...chord, start: 960, end: 1440 }, 0);
  expect(b.colors.map((c) => c.midi)).toEqual([68]);
  expect(b.matches.map((o) => o.mode)).toContain("Frigio dominante");
  expect(b.matches.map((o) => o.mode)).not.toContain("Mixolidio");
});

it("conserva las lecturas ambiguas y no cuenta el bajo de la base ni ataques sin altura", () => {
  const events: MusicalEvent[] = [
    lead(59),
    lead(71),
    { ...lead(61), track: "bass" },
    { ...lead(68), articulation: "dead" },
    { ...lead(70), countIn: true },
  ];
  const a = phraseHarmony(events, chord, 0);
  expect(a.played.map((n) => n.tone?.degree)).toEqual(["3"]);
  expect(a.target).toBeUndefined();
  expect(a.matches.length).toBeGreaterThan(1);
  expect(a.matches).toHaveLength(a.candidates.length);
});
it("explicita las notas ajenas si ninguna escala cubre todo", () => {
  const a = phraseHarmony([lead(68), lead(69)], chord, 0);
  expect(a.matches).toHaveLength(0);
  expect(a.candidates.every((o) => o.outside.length > 0)).toBe(true);
});
it("reconoce la novena menor escrita en el acorde aunque se toque en otra octava", () => {
  const a = phraseHarmony([lead(56)], { ...chord, quality: "7b9" }, 0);
  expect(a.played[0].tone?.degree).toBe("♭9");
  expect(a.colors).toHaveLength(0);
});
it("conserva el nombre de la fundamental del cifrado al transportar", () => {
  const a = phraseHarmony([lead(61), lead(65)], { ...chord, root: 1 }, 2);
  expect(a.played.map((n) => n.tone?.note)).toEqual(["C♯", "E♯"]);
});
it("permite comparar la segunda de La eólico y La frigio sobre Am con Fa y Sol", () => {
  const a = phraseHarmony(
    [lead(64), lead(65), lead(67), lead(69)],
    { ...chord, quality: "minor", root: 9 },
    9,
  );
  expect(a.contrast?.degree).toBe(1);
  expect(a.contrast?.modes.map((m) => m.notes[1]).sort()).toEqual([1, 2]);
  expect(a.matches).toHaveLength(2);
});
