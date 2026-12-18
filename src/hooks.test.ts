/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";

const sources = import.meta.glob("./**/*.tsx", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;
/** Hooks called by a component after a line where it may already have returned. */
export function lateHooks(source: string) {
  const found: string[] = [];
  let branch = false,
    returned = false;
  for (const line of source.split("\n")) {
    // Formatted code: no indentation starts another function and two spaces are its body.
    if (/^\S/.test(line)) branch = returned = false;
    else if (/^  \S/.test(line)) {
      branch = /^  if \(/.test(line);
      if (branch && /\) return\b/.test(line)) returned = true;
      if (returned && /^  (const .*= |)use[A-Z]\w*[(<]/.test(line)) found.push(line.trim());
    } else if (branch && /^    return\b/.test(line)) returned = true;
  }
  return found;
}
describe("components", () => {
  it("call every hook before a conditional return", () => {
    expect(
      lateHooks(
        "function A() {\n  if (x)\n    return (\n      1\n    );\n  const a = useMemo(() => 1, []);\n}",
      ),
    ).toHaveLength(1);
    const late = Object.entries(sources).flatMap(([file, text]) =>
      lateHooks(text).map((l) => file + ": " + l),
    );
    expect(late).toEqual([]);
  });
});
