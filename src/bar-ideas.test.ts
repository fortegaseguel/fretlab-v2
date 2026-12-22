import { describe, expect, it } from "vitest";
import { barIdeas } from "./bar-ideas";
import { scoreMeasures } from "./components/score-measures";
import { realize } from "./guided-material";
import { analyzeRoles } from "./note-roles";
import { pieces } from "./pieces";

const all = Object.entries(pieces).flatMap(([chapter, list]) =>
  Object.entries(list ?? {}).map(([unit, example]) => ({ at: chapter + " " + unit, example })),
);

describe("bar ideas", () => {
  it("say in a few words what each bar of every piece does", () => {
    const count = new Map<string, number>();
    const poor: string[] = [];
    for (const { at, example } of all) {
      const m = realize(example, 0, 12);
      const harmony = m.harmony ?? [];
      const measures = scoreMeasures(m.score);
      const ideas = barIdeas(
        m.score.events,
        measures,
        harmony,
        analyzeRoles(m.score.events, harmony, m.root),
        m.root,
      );
      expect(ideas.length, at).toBe(measures.length);
      for (const idea of ideas) {
        expect(idea.length, at + ": " + idea).toBeLessThanOrEqual(32);
        const kind = idea.replace(/ (la|de) .*/, "");
        count.set(kind, (count.get(kind) ?? 0) + 1);
      }
      // A piece that says the same thing in every bar teaches nothing about choosing.
      if (new Set(ideas).size < 3) poor.push(at + ": " + ideas.join(" / "));
    }
    console.log(
      [...count].sort((a, b) => b[1] - a[1]),
      poor.length,
      all.length,
    );
    console.log(poor.join("\n"));
  });
});
