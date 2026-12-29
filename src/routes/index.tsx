import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Lightbulb, RotateCcw, X } from "lucide-react";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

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

const gridColumns: CSSProperties = {
  gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
};

// When the opening splash has finished and the board tiles start to drop in.
const INTRO_TILE_DELAY_MS = 2000;
const BURST_PIECES = 18;

/** Full-screen splash that plays once on load, then fades away on its own. */
function IntroSplash() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex animate-intro-out flex-col items-center justify-center gap-6 bg-background bg-backdrop"
    >
      <div className="grid size-24 gap-1.5 sm:size-28" style={gridColumns}>
        {getPattern(0).cells.map((on, index) => (
          <span
            key={index}
            className={`animate-intro-pixel rounded-md ${on ? "tile-on" : "tile-off"}`}
            style={{ animationDelay: `${index * 45}ms` }}
          />
        ))}
      </div>
      <p className="animate-intro-title text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        Pixel <span className="animate-sheen text-gradient-brand">Logic</span>
      </p>
    </div>
  );
}

/** Little squares that fly out from the board when a pattern is solved. */
function Burst() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {Array.from({ length: BURST_PIECES }, (_, index) => {
        const angle = (index / BURST_PIECES) * Math.PI * 2;
        const distance = 120 + (index % 3) * 45;
        const style = {
          "--dx": `${Math.round(Math.cos(angle) * distance)}px`,
          "--dy": `${Math.round(Math.sin(angle) * distance)}px`,
          animationDelay: `${(index % 4) * 40}ms`,
        } as CSSProperties;
        return (
          <span
            key={index}
            style={style}
            className={`absolute top-1/2 left-1/2 size-3 animate-burst rounded-xs opacity-0 ${
              index % 2 === 0 ? "bg-pixel-on" : "bg-primary-glow"
            }`}
          />
        );
      })}
    </div>
  );
}

function Index() {
  const [grid, setGrid] = useState<boolean[]>(emptyGrid);
  const [result, setResult] = useState<Result>(null);
  const [showHint, setShowHint] = useState(false);
  const [patternIndex, setPatternIndex] = useState(0);
  const [solved, setSolved] = useState<readonly number[]>([]);
  // Counts pattern changes, so the tiles replay their drop-in for each new round.
  const [round, setRound] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const pattern = getPattern(patternIndex);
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
    if (correct) {
      setSolved((current) => (current.includes(patternIndex) ? current : [...current, patternIndex]));
    } else if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
    setRound((value) => value + 1);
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background bg-backdrop px-4 py-10 font-display">
      <IntroSplash />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 size-96 animate-float rounded-full bg-pixel-on/20 blur-3xl" />
        <div className="absolute -right-24 -bottom-32 size-112 animate-float rounded-full bg-orb/25 blur-3xl [animation-delay:-8s]" />
      </div>

      <section className="glass-card relative w-full max-w-md animate-card-in rounded-3xl border border-border p-6 sm:p-8">
        <header className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Pixel <span className="animate-sheen text-gradient-brand">Logic</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Each round hides a different pattern. Light up the matching squares, then press Check.
          </p>

          <div className="mt-5 flex flex-col items-center gap-2">
            <ol aria-label="Progress" className="flex items-center gap-1.5">
              {PATTERNS.map((_, index) => {
                const isCurrent = index === patternIndex;
                const isSolved = solved.includes(index);
                return (
                  <li
                    key={index}
                    aria-label={`Pattern ${index + 1}${isSolved ? ", solved" : ""}${isCurrent ? ", current" : ""}`}
                    className={`h-2 rounded-full transition-all duration-300 ${isCurrent ? "w-7" : "w-2"} ${
                      isSolved ? "bg-gradient-brand" : isCurrent ? "bg-foreground" : "bg-pixel-off"
                    }`}
                  />
                );
              })}
            </ol>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
              Pattern {patternIndex + 1} of {PATTERNS.length}
            </p>
          </div>
        </header>

        <div className="relative mx-auto mt-6 w-full max-w-xs">
          {result === "correct" && <Burst />}
          <div
            ref={gridRef}
            role="group"
            aria-label="Pixel grid"
            onKeyDown={handleGridKeyDown}
            className={`grid aspect-square w-full gap-2 rounded-2xl bg-background/50 p-2 ring-2 transition-shadow duration-300 sm:gap-3 sm:p-3 ${
              result === "correct"
                ? "shadow-glow ring-success"
                : result === "wrong"
                  ? "ring-destructive"
                  : "ring-border"
            }`}
            style={gridColumns}
          >
            {grid.map((selected, index) => (
              <div
                key={`${round}-${index}`}
                className="animate-tile-in"
                style={{
                  animationDelay: `${(round === 0 ? INTRO_TILE_DELAY_MS : 0) + index * 35}ms`,
                }}
              >
                <button
                  ref={(element) => {
                    cellRefs.current[index] = element;
                  }}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`Square ${index + 1}`}
                  onClick={() => handleToggle(index)}
                  style={result === "correct" ? { animationDelay: `${index * 30}ms` } : undefined}
                  className={`block aspect-square w-full cursor-pointer rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-90 ${focusRing} ${
                    selected ? "tile-on hover:brightness-110" : "tile-off hover:brightness-125"
                  } ${result === "correct" && selected ? "animate-pop" : ""}`}
                />
              </div>
            ))}
          </div>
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
            className="mt-3 flex animate-rise items-center gap-4 rounded-2xl border border-border bg-muted/70 p-3"
          >
            <div
              role="img"
              aria-label="Target pattern"
              className="grid size-16 shrink-0 gap-1"
              style={gridColumns}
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
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 py-3 text-base font-bold text-primary-foreground shadow-glow transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[0.98] ${focusRing}`}
          >
            <Check className="size-5" aria-hidden="true" />
            Check
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={!canReset}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-secondary/70 px-4 py-3 text-base font-bold text-secondary-foreground transition hover:-translate-y-0.5 hover:bg-accent active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-secondary/70 ${focusRing}`}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={handleNextPattern}
          className={`group mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-base font-bold transition active:scale-[0.98] ${focusRing} ${
            result === "correct"
              ? "border-transparent bg-gradient-brand text-primary-foreground shadow-glow hover:brightness-110"
              : "border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          }`}
        >
          {result === "correct" ? "Next pattern" : "Skip to next pattern"}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>

        <div className="mt-6 flex h-12 items-center justify-center" aria-live="polite">
          {result === "correct" && (
            <p
              role="status"
              className="inline-flex animate-rise items-center gap-2 rounded-full bg-success-soft px-5 py-2 text-xl font-bold text-success"
            >
              <Check className="size-5" aria-hidden="true" />
              Correct!
            </p>
          )}
          {result === "wrong" && (
            <p
              role="status"
              className="inline-flex animate-rise items-center gap-2 rounded-full bg-destructive-soft px-5 py-2 text-xl font-bold text-destructive"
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
