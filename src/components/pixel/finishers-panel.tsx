import { useSuspenseQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";

import { finishersQueryOptions } from "@/lib/finishers";

/** Public list of everyone who has solved all the patterns. */
export function FinishersPanel({ highlightName }: { highlightName: string | null }) {
  const { data } = useSuspenseQuery(finishersQueryOptions);
  const { finishers, total, failed } = data;

  return (
    <aside
      aria-labelledby="finishers-title"
      className="glass-card w-full animate-card-in rounded-3xl border border-border p-6 [animation-delay:1.85s] sm:p-8"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-primary-foreground shadow-glow">
            <Trophy className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="finishers-title" className="truncate text-xl font-bold text-foreground">
              Completed by
            </h2>
            <p className="text-sm text-muted-foreground">Everyone who solved all 8 patterns</p>
          </div>
        </div>
        <span
          aria-label={`${total} finishers`}
          className="shrink-0 rounded-full bg-success-soft px-3 py-1 font-mono text-sm font-semibold text-success"
        >
          {total}
        </span>
      </div>

      {failed ? (
        <p className="mt-6 rounded-2xl border border-border bg-muted/60 p-4 text-sm text-muted-foreground">
          The list couldn't be loaded right now. It will try again shortly.
        </p>
      ) : finishers.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No one has finished yet. Be the first!
        </p>
      ) : (
        <ol className="mt-6 flex max-h-112 flex-col gap-2 overflow-y-auto pr-1">
          {finishers.map((finisher, index) => {
            const isYou = highlightName !== null && finisher.name === highlightName;
            return (
              <li
                key={finisher.id}
                className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-3 py-2.5 ${
                  isYou ? "border-success bg-success-soft" : "border-border bg-muted/50"
                }`}
              >
                <span className="w-8 font-mono text-xs text-muted-foreground">
                  #{total - index}
                </span>
                <span className="truncate font-medium text-foreground">{finisher.name}</span>
                {isYou && (
                  <span className="rounded-full bg-success px-2 py-0.5 text-xs font-bold text-primary-foreground">
                    You
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {!failed && total > finishers.length && (
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Showing the latest {finishers.length} of {total}.
        </p>
      )}
    </aside>
  );
}
