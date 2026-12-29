export const GRID_SIZE = 4;
export const CELL_COUNT = GRID_SIZE * GRID_SIZE;

export type Pattern = {
  name: string;
  cells: readonly boolean[];
};

// Each pattern is drawn row by row: "#" is a lit square, "." is an unlit one.
function pattern(name: string, rows: [string, string, string, string]): Pattern {
  return { name, cells: [...rows.join("")].map((char) => char === "#") };
}

const FIRST_PATTERN = pattern("Cross", ["#..#", ".##.", ".##.", "#..#"]);

export const PATTERNS: readonly Pattern[] = [
  FIRST_PATTERN,
  pattern("Frame", ["####", "#..#", "#..#", "####"]),
  pattern("Checkerboard", ["#.#.", ".#.#", "#.#.", ".#.#"]),
  pattern("Plus", [".##.", "####", "####", ".##."]),
  pattern("Diagonal", ["#...", ".#..", "..#.", "...#"]),
  pattern("Stripes", ["####", "....", "####", "...."]),
  pattern("Corners", ["#..#", "....", "....", "#..#"]),
  pattern("Corner piece", ["#...", "#...", "#...", "####"]),
];

export function getPattern(index: number): Pattern {
  return PATTERNS[index] ?? FIRST_PATTERN;
}

export function nextPatternIndex(index: number): number {
  return (index + 1) % PATTERNS.length;
}

export function emptyGrid(): boolean[] {
  return Array.from({ length: CELL_COUNT }, () => false);
}

export function toggleCell(grid: readonly boolean[], index: number): boolean[] {
  return grid.map((value, i) => (i === index ? !value : value));
}

export function matchesPattern(grid: readonly boolean[], target: readonly boolean[]): boolean {
  return grid.length === target.length && grid.every((value, i) => value === target[i]);
}

/** A player has completed the puzzle only once every pattern is solved. */
export function isComplete(solved: readonly number[]): boolean {
  return PATTERNS.every((_, index) => solved.includes(index));
}

export const MAX_NAME_LENGTH = 30;

/** Tidies a typed name: trims it, collapses repeated spaces and caps its length. */
export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH).trim();
}
