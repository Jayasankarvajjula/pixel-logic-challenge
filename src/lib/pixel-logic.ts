export const GRID_SIZE = 4;
export const CELL_COUNT = GRID_SIZE * GRID_SIZE;

// Predefined solution: an "X" across both diagonals.
// 1 0 0 1
// 0 1 1 0
// 0 1 1 0
// 1 0 0 1
export const TARGET_PATTERN: readonly boolean[] = [
  true, false, false, true,
  false, true, true, false,
  false, true, true, false,
  true, false, false, true,
];

export function emptyGrid(): boolean[] {
  return Array.from({ length: CELL_COUNT }, () => false);
}

export function toggleCell(grid: readonly boolean[], index: number): boolean[] {
  return grid.map((value, i) => (i === index ? !value : value));
}

export function matchesPattern(
  grid: readonly boolean[],
  pattern: readonly boolean[] = TARGET_PATTERN,
): boolean {
  return grid.length === pattern.length && grid.every((value, i) => value === pattern[i]);
}
