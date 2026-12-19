import { expect, it } from "vitest";
import { scaleQuery } from "./zoom";
it("moves the breakpoints with the size", () => {
  expect(scaleQuery("(max-width: 760px)", 1.5)).toBe("(max-width: 1140px)");
  expect(scaleQuery("(min-width: 761px) and (max-width: 1100px)", 1.1)).toBe(
    "(min-width: 837.1px) and (max-width: 1210px)",
  );
  expect(scaleQuery("(prefers-reduced-motion: reduce)", 1.5)).toBe("(prefers-reduced-motion: reduce)");
});
