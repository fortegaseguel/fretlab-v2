import { expect, it } from "vitest";
import { originalExample, originalLevels, readable, realize } from "./guided-material";
import { barVoices } from "./components/notation-figures";
import { scoreMeasures } from "./components/score-measures";

const all = originalLevels.flatMap((level) =>
  level.examples.flatMap((ex) => Object.keys(ex.variants).map((key) => [level, ex, key] as const)),
);
it("writes every V1 example on the staff, detached notes included", () => {
  const missing: string[] = [];
  for (const [level, ex, key] of all) {
    const m = realize(originalExample(level, ex, key), 0, 12, { maxReach: 5 });
    for (const bar of scoreMeasures(m.score))
      if (!barVoices(m.score.events, bar.start, bar.end))
        missing.push(ex.title + " " + key + " " + bar.number);
  }
  expect(missing).toEqual([]);
});
it("explains V1 material in sentences, without changing the originals", () => {
  for (const [, ex] of all)
    expect(readable(ex.explanation)).not.toMatch(/del símbolo|guías omitidas|con partida|voicing real/);
  expect(
    readable(
      "1 notas del símbolo; 1 guías omitidas; 0 comunes con partida; 0 con acorde anterior y 2 con siguiente en el recorrido.",
    ),
  ).toBe(
    "Este material contiene una nota del acorde, pero le falta una nota guía (la tercera o la séptima). También tiene en común 2 notas con el siguiente. Úsalas como puente.",
  );
});
