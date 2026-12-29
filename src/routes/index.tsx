import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Lightbulb, RotateCcw, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";

import {
  GRID_SIZE,
  PATTERNS,
  emptyGrid,
  getPattern,
  matchesPattern,
  nextPatternIndex,
  toggleCell,
} from "@/lib/pixel-logic";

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

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Index() {
  const [grid, setGrid] = useState<boolean[]>(emptyGrid);
  const [result, setResult] = useState<Result>(null);
  const [showHint, setShowHint] = useState(false);
  const [patternIndex, setPatternIndex] = useState(0);
  const pattern = getPattern(patternIndex);
  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedCount = grid.filter(Boolean).length;
  const canReset = selectedCount > 0 || result !== null;

  function handleToggle(index: number) {
    setGrid((current) => toggleCell(current, index));
    // A changed grid makes the last verdict stale.
    setResult(null);
  }

  function handleCheck() {
    const correct = matchesPattern(grid, pattern.cells);
    setResult(correct ? "correct" : "wrong");
    if (!correct && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gridRef.current?.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-8px)" },
          { transform: "translateX(8px)" },
          { transform: "translateX(-5px)" },
          { transform: "translateX(5px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 360, easing: "ease-in-out" },
      );
    }
  }

  function handleReset() {
    setGrid(emptyGrid());
    setResult(null);
  }

  function handleNextPattern() {
    setPatternIndex(nextPatternIndex);
    setGrid(emptyGrid());
    setResult(null);
    setShowHint(false);
  }

  function handleGridKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = cellRefs.current.findIndex((cell) => cell === document.activeElement);
    if (current < 0) return;
    const row = Math.floor(current / GRID_SIZE);
    const col = current % GRID_SIZE;
    let next = current;
    if (event.key === "ArrowRight" && col < GRID_SIZE - 1) next = current + 1;
    else if (event.key === "ArrowLeft" && col > 0) next = current - 1;
    else if (event.key === "ArrowDown" && row < GRID_SIZE - 1) next = current + GRID_SIZE;
    else if (event.key === "ArrowUp" && row > 0) next = current - GRID_SIZE;
    else return;
    event.preventDefault();
    cellRefs.current[next]?.focus();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background bg-backdrop px-4 py-10 font-display">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl sm:p-8">
        <header className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Pattern {patternIndex + 1} of {PATTERNS.length}
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Pixel <span className="text-primary">Logic</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Each round hides a different pattern. Light up the matching squares, then press Check.
          </p>
        </header>

        <div
          ref={gridRef}
          role="group"
          aria-label="Pixel grid"
          onKeyDown={handleGridKeyDown}
          className={`mx-auto mt-8 grid aspect-square w-full max-w-xs gap-2 rounded-2xl p-2 ring-2 transition-shadow duration-300 sm:gap-3 sm:p-3 ${
            result === "correct"
              ? "ring-success"
              : result === "wrong"
                ? "ring-destructive"
                : "ring-transparent"
          }`}
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
        >
          {grid.map((selected, index) => (
            <button
              key={index}
              ref={(element) => {
                cellRefs.current[index] = element;
              }}
              type="button"
              aria-pressed={selected}
              aria-label={`Square ${index + 1}`}
              onClick={() => handleToggle(index)}
              style={result === "correct" ? { animationDelay: `${index * 30}ms` } : undefined}
              className={`aspect-square cursor-pointer rounded-xl transition-all duration-150 active:scale-90 motion-reduce:animate-none ${focusRing} ${
                selected
                  ? "bg-pixel-on shadow-glow hover:brightness-110"
                  : "bg-pixel-off hover:brightness-125"
              } ${result === "correct" && selected ? "animate-pop" : ""}`}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-mono text-xs text-muted-foreground">
            {selectedCount} of {grid.length} selected
          </p>
          <button
            type="button"
            aria-expanded={showHint}
            aria-controls="pattern-hint"
            onClick={() => setShowHint((value) => !value)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition hover:bg-accent hover:text-accent-foreground ${focusRing}`}
          >
            <Lightbulb className="size-3.5" aria-hidden="true" />
            {showHint ? "Hide hint" : "Show hint"}
          </button>
        </div>

        {showHint && (
          <div
            id="pattern-hint"
            className="mt-3 flex animate-rise items-center gap-4 rounded-2xl border border-border bg-muted p-3 motion-reduce:animate-none"
          >
            <div
              role="img"
              aria-label="Target pattern"
              className="grid size-16 shrink-0 gap-1"
              style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
            >
              {pattern.cells.map((on, index) => (
                <span key={index} className={`rounded-sm ${on ? "bg-pixel-on" : "bg-pixel-off"}`} />
              ))}
            </div>
            <p className="min-w-0 text-sm text-muted-foreground">
              <span className="font-bold text-foreground">{pattern.name}.</span> Copy this
              pattern: green squares lit, gray ones left off.
            </p>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleCheck}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-base font-bold text-primary-foreground transition hover:brightness-110 active:scale-[0.98] ${focusRing}`}
          >
            <Check className="size-5" aria-hidden="true" />
            Check
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={!canReset}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-4 py-3 text-base font-bold text-secondary-foreground transition hover:bg-accent active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-secondary ${focusRing}`}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={handleNextPattern}
          className={`mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-base font-bold transition active:scale-[0.98] ${focusRing} ${
            result === "correct"
              ? "border-transparent bg-primary text-primary-foreground shadow-glow hover:brightness-110"
              : "border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          }`}
        >
          {result === "correct" ? "Next pattern" : "Skip to next pattern"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>

        <div className="mt-6 flex h-12 items-center justify-center" aria-live="polite">
          {result === "correct" && (
            <p
              role="status"
              className="inline-flex animate-rise items-center gap-2 rounded-full bg-success-soft px-5 py-2 text-xl font-bold text-success motion-reduce:animate-none"
            >
              <Check className="size-5" aria-hidden="true" />
              Correct!
            </p>
          )}
          {result === "wrong" && (
            <p
              role="status"
              className="inline-flex animate-rise items-center gap-2 rounded-full bg-destructive-soft px-5 py-2 text-xl font-bold text-destructive motion-reduce:animate-none"
            >
              <X className="size-5" aria-hidden="true" />
              Try Again!
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
