import { describe, expect, it } from "vitest";
import {
  CELL_COUNT,
  PATTERNS,
  emptyGrid,
  getPattern,
  matchesPattern,
  nextPatternIndex,
  toggleCell,
} from "@/lib/pixel-logic";

describe("pixel logic", () => {
  it("accepts a selection equal to the current pattern", () => {
    for (const { cells } of PATTERNS) {
      expect(matchesPattern([...cells], cells)).toBe(true);
    }
  });

  it("rejects an empty grid and a selection that is one square off", () => {
    for (const { cells } of PATTERNS) {
      expect(matchesPattern(emptyGrid(), cells)).toBe(false);
      expect(matchesPattern(toggleCell(cells, 1), cells)).toBe(false);
    }
  });

  it("rejects the answer to a different pattern", () => {
    expect(matchesPattern([...getPattern(0).cells], getPattern(1).cells)).toBe(false);
  });

  it("offers several distinct 4×4 patterns and cycles through them", () => {
    expect(PATTERNS.length).toBeGreaterThan(1);
    const keys = PATTERNS.map(({ cells }) => cells.map(Number).join(""));
    expect(new Set(keys).size).toBe(PATTERNS.length);
    expect(keys.every((key) => key.length === CELL_COUNT)).toBe(true);
    expect(nextPatternIndex(0)).toBe(1);
    expect(nextPatternIndex(PATTERNS.length - 1)).toBe(0);
  });

  it("toggles a square on and off", () => {
    const on = toggleCell(emptyGrid(), 5);
    expect(on[5]).toBe(true);
    expect(toggleCell(on, 5)[5]).toBe(false);
  });
});
