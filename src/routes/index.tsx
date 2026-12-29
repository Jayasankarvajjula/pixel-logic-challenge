import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { GRID_SIZE, emptyGrid, matchesPattern, toggleCell } from "@/lib/pixel-logic";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pixel Logic" },
      {
        name: "description",
        content: "Pixel Logic — light up the right squares on a 4×4 grid to match the hidden pattern.",
      },
      { property: "og:title", content: "Pixel Logic" },
      {
        property: "og:description",
        content: "Light up the right squares on a 4×4 grid to match the hidden pattern.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Result = "correct" | "wrong" | null;

function Index() {
  const [grid, setGrid] = useState<boolean[]>(emptyGrid);
  const [result, setResult] = useState<Result>(null);

  const selectedCount = grid.filter(Boolean).length;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 font-display">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl sm:p-8">
        <header className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
            4 × 4 puzzle
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Pixel <span className="text-primary">Logic</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Tap squares to light them up, then check your pattern.
          </p>
        </header>

        <div
          role="group"
          aria-label="Pixel grid"
          className="mx-auto mt-8 grid aspect-square w-full max-w-xs gap-2 sm:gap-3"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {grid.map((selected, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={selected}
              aria-label={`Square ${index + 1}`}
              onClick={() => setGrid((current) => toggleCell(current, index))}
              className={`aspect-square rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 ${
                selected
                  ? "bg-pixel-on shadow-glow"
                  : "bg-pixel-off hover:brightness-125"
              }`}
            />
          ))}
        </div>

        <p className="mt-4 text-center font-mono text-xs text-muted-foreground">
          {selectedCount} selected
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setResult(matchesPattern(grid) ? "correct" : "wrong")}
            className="rounded-xl bg-primary px-4 py-3 text-base font-bold text-primary-foreground transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Check
          </button>
          <button
            type="button"
            onClick={() => {
              setGrid(emptyGrid());
              setResult(null);
            }}
            className="rounded-xl border border-border bg-secondary px-4 py-3 text-base font-bold text-secondary-foreground transition hover:bg-accent active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Reset
          </button>
        </div>

        <div className="mt-6 flex h-10 items-center justify-center" aria-live="polite">
          {result === "correct" && (
            <p role="status" className="text-2xl font-bold text-success">
              Correct!
            </p>
          )}
          {result === "wrong" && (
            <p role="status" className="text-2xl font-bold text-destructive">
              Try Again!
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
