import type { CSSProperties } from "react";

import { GRID_SIZE, getPattern } from "@/lib/pixel-logic";

export const gridColumns: CSSProperties = {
  gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
};

const BURST_PIECES = 18;

/** Full-screen splash that plays once on load, then fades away on its own. */
export function IntroSplash() {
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
export function Burst() {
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
