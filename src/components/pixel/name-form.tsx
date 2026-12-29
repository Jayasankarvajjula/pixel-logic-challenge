import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";

import { MAX_NAME_LENGTH, cleanName } from "@/lib/pixel-logic";

/** First step: the player says who they are before the puzzle starts. */
export function NameForm({ onStart }: { onStart: (name: string) => void }) {
  const [value, setValue] = useState("");
  const [showError, setShowError] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = cleanName(value);
    if (!name) {
      setShowError(true);
      return;
    }
    onStart(name);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8">
      <label htmlFor="player-name" className="block text-sm font-bold text-foreground">
        Your name
      </label>
      <p id="player-name-help" className="mt-1 text-sm text-muted-foreground">
        Solve all 8 patterns and your name joins the list of finishers.
      </p>
      <input
        id="player-name"
        name="name"
        type="text"
        autoComplete="name"
        maxLength={MAX_NAME_LENGTH}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setShowError(false);
        }}
        aria-describedby={showError ? "player-name-error" : "player-name-help"}
        aria-invalid={showError}
        placeholder="e.g. Asha Rao"
        className="mt-3 w-full rounded-xl border border-input bg-background/60 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive"
      />
      {showError && (
        <p id="player-name-error" role="alert" className="mt-2 text-sm font-medium text-destructive">
          Please enter your name to start.
        </p>
      )}
      <button
        type="submit"
        className="group mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 py-3 text-base font-bold text-primary-foreground shadow-glow transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Start playing
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </button>
    </form>
  );
}
