import { describe, expect, it } from "vitest";
import { chapterOrder, unitTitlesFor } from "./course";
import { news, weekLabel } from "./news";

const spaces = ["study", "playground", "jam", "atlas", "library"];
const tools = [
  "arrange",
  "expression",
  "foundations",
  "exercises",
  "scales",
  "chords",
  "progressions",
  "degrees",
  "combine",
  "library",
  "caged",
  "position",
  "frets",
];
describe("beta news", () => {
  it("weeks start on Monday, newest first, none repeated", () => {
    for (const w of news) expect(new Date(w.week + "T12:00:00Z").getUTCDay()).toBe(1);
    expect([...news].sort((a, b) => b.week.localeCompare(a.week))).toEqual(news);
    expect(new Set(news.map((w) => w.week)).size).toBe(news.length);
    expect(weekLabel("2026-12-21")).toBe("semana del 21 de diciembre");
  });
  it("every item is short and opens a place that exists", () => {
    for (const w of news) {
      expect(w.items.length).toBeGreaterThan(0);
      for (const n of w.items) {
        expect(n.title.length, n.title).toBeLessThan(60);
        expect(n.text.length, n.title).toBeLessThan(200);
        const l = n.link;
        if (!l) continue;
        const targets = [l.lesson, l.chapter, l.space, l.tool, l.reference].filter(Boolean);
        expect(targets.length, n.title).toBe(1);
        if (l.lesson) expect(unitTitlesFor(l.lesson[0]), n.title).toContain(l.lesson[1]);
        if (l.chapter) expect(chapterOrder, n.title).toContain(l.chapter);
        if (l.space) expect(spaces).toContain(l.space);
        if (l.tool) expect(tools).toContain(l.tool);
      }
    }
  });
});
