import { describe, expect, it } from "vitest";
import { barIdeas } from "./bar-ideas";
import { chordRole } from "./chord-role";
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
    // Only the very first lessons, of one or two notes, may repeat themselves.
    expect(poor.length, poor.join("\n")).toBeLessThanOrEqual(2);
  });
});

describe("chord roles", () => {
  it("say what every chord of every piece does, briefly", () => {
    const seen = new Map<string, number>();
    for (const { at, example } of all) {
      const m = realize(example, 0, 12);
      const harmony = m.harmony ?? [];
      harmony.forEach((h, i) => {
        const role = chordRole(h, harmony[i + 1], m.root, harmony);
        expect(role.length, at + ": " + role).toBeLessThanOrEqual(36);
        const kind = role.replace(/ (a|el) [A-G].*$/, "");
        seen.set(kind, (seen.get(kind) ?? 0) + 1);
      });
    }
    expect(seen.size).toBeGreaterThan(8);
  });
});
