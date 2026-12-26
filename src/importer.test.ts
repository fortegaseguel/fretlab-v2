import { expect, it } from "vitest";
import { exporter, importer, Settings } from "@coderline/alphatab";
import { importGuitarPro, playingOrder } from "./importer";
import { barVoices } from "./components/notation-figures";

async function roundTrip(tex: string) {
  const reader = new importer.AlphaTexImporter();
  reader.initFromString(tex, new Settings());
  const bytes = new exporter.Gp7Exporter().export(reader.readScore());
  return importGuitarPro(new File([new Uint8Array(bytes)], "test.gp"));
}
const plainBar = { isRepeatStart: false, repeatCount: 0, alternateEndings: 0 };

it("writes out repeats and numbered endings", () => {
  expect(playingOrder([plainBar, plainBar])).toEqual([0, 1]);
  expect(
    playingOrder([
      plainBar,
      { ...plainBar, isRepeatStart: true },
      { ...plainBar, alternateEndings: 1, repeatCount: 2 },
      { ...plainBar, alternateEndings: 2 },
      plainBar,
    ]),
  ).toEqual([0, 1, 2, 1, 3, 4]);
  // A repeat without an opening sign goes back to the beginning.
  expect(playingOrder([plainBar, { ...plainBar, repeatCount: 3 }, plainBar])).toEqual([0, 1, 0, 1, 0, 1, 2]);
});
it("keeps the meter, the key and the written bar numbers", async () => {
  const [m] = await roundTrip(
    "\\tempo 92 . \\ts 6 8 \\ks d \\ro :8 2.3 3.3 0.2 2.2 3.2 0.1 | \\rc 2 :4 2.1{d} 0.1{d} | \\ts 4 4 :4 2.3 2.3 2.3 2.3",
  );
  expect(m.root).toBe(2);
  expect(m.score.tempo[0].bpm).toBe(92);
  expect(m.score.measures!.map((x) => [x.number, x.numerator, x.denominator ?? 4, x.end - x.start])).toEqual([
    [1, 6, 8, 1440],
    [2, 6, 8, 1440],
    [1, 6, 8, 1440],
    [2, 6, 8, 1440],
    [3, 4, 4, 1920],
  ]);
  for (const bar of m.score.measures!) expect(barVoices(m.score.events, bar.start, bar.end)).not.toBeNull();
});
it("sounds at the capo and separates the voices", async () => {
  const [m] = await roundTrip("\\capo 2 . \\voice :4 0.1 1.1 3.1 0.1 \\voice :1 0.6");
  const first = m.score.events.filter((e) => e.startTick === 0);
  expect(first.map((e) => e.pitch).sort()).toEqual([42, 66]);
  expect(m.score.events.every((e) => m.tuning[e.string!] + e.fret! === e.pitch)).toBe(true);
  expect(first.map((e) => e.part).sort()).toEqual(["lower", "upper"]);
});
it("keeps the tracks of one file together as one piece", async () => {
  const parts = await roundTrip(
    '\\title "Tema" . \\track "Guitarra" :4 0.1 1.1 3.1 0.1 \\track "Bajo" \\tuning E1 A1 D2 G2 :4 0.4 2.4 3.4 0.4',
  );
  expect(parts.map((m) => m.piece?.track)).toEqual(["Guitarra", "Bajo"]);
  expect(new Set(parts.map((m) => m.piece?.id)).size).toBe(1);
  expect(parts[0].piece?.title).toBe("Tema");
});
