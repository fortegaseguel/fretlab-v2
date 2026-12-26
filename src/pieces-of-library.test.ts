import { expect, it } from "vitest";
import { groupPieces, mainTrack, siblings } from "./pieces-of-library";
import type { Material } from "./session";

const track = (id: string, title: string, tuning: number[], piece?: Material["piece"]): Material => ({
  id,
  title,
  source: "import",
  tuning,
  root: 0,
  min: 0,
  max: 12,
  score: { events: [], durationTicks: 0, tempo: [{ tick: 0, bpm: 90 }], beatsPerBar: 4 },
  ...(piece && { piece }),
});
const guitar = [40, 45, 50, 55, 59, 64],
  bass = [28, 33, 38, 43];

it("joins the tracks of a file, first to last, and opens on a guitar", () => {
  const p = { id: "p", title: "Tema" };
  // The library keeps the newest first: the last track of the file comes first.
  const list = [
    track("b", "Tema · Bajo", bass, { ...p, track: "Bajo" }),
    track("g", "Tema · Guitarra", guitar, { ...p, track: "Guitarra" }),
    track("x", "Otra", guitar),
  ];
  const pieces = groupPieces(list);
  expect(pieces.map((x) => [x.title, x.tracks.map((t) => t.name)])).toEqual([
    ["Tema", ["Guitarra", "Bajo"]],
    ["Otra", ["Otra"]],
  ]);
  expect(mainTrack({ ...pieces[0], tracks: [...pieces[0].tracks].reverse() }).id).toBe("g");
  expect(siblings(list[0], list)?.tracks.length).toBe(2);
  expect(siblings(list[2], list)).toBeNull();
});
it("joins by title the tracks imported before pieces existed", () => {
  const list = [track("1", "Viejo · Bajo", bass), track("2", "Viejo · Lead", guitar)];
  expect(groupPieces(list).map((x) => [x.title, x.tracks.map((t) => t.name)])).toEqual([
    ["Viejo", ["Lead", "Bajo"]],
  ]);
});
it("names a saved version after its track", () => {
  const v = {
    ...track("v", "Tema · Guitarra · +2 st", guitar, { id: "p", title: "Tema", track: "Guitarra" }),
    parentId: "g",
  };
  expect(groupPieces([v])[0].tracks[0].name).toBe("Guitarra · +2 st");
});
