import { describe, expect, it } from "vitest";
import { TARGET_PATTERN, emptyGrid, matchesPattern, toggleCell } from "@/lib/pixel-logic";

describe("pixel logic", () => {
  it("accepts a selection equal to the predefined pattern", () => {
    expect(matchesPattern([...TARGET_PATTERN])).toBe(true);
  });

  it("rejects an empty grid and a selection that is one square off", () => {
    expect(matchesPattern(emptyGrid())).toBe(false);
    expect(matchesPattern(toggleCell(TARGET_PATTERN, 1))).toBe(false);
  });

  it("toggles a square on and off", () => {
    const on = toggleCell(emptyGrid(), 5);
    expect(on[5]).toBe(true);
    expect(toggleCell(on, 5)[5]).toBe(false);
  });
});
