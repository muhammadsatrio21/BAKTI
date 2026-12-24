"use client";

import { CircleCheck } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { setActivityDone } from "./actions";

export function DoneButton({ id, title, isDone }: { id: string; title: string; isDone: boolean }) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useOptimistic(isDone);

  function toggle() {
    startTransition(async () => {
      setDone(!done);
      setError((await tryAction(() => setActivityDone(id, !done))).error);
    });
  }

  return (
    <div className="mt-4 space-y-3">
      <button
        type="button"
        aria-pressed={done}
        aria-label={`Tandai terlaksana: ${title}`}
        disabled={isPending}
        onClick={toggle}
        className={`flex min-h-12 w-full items-center justify-center gap-2.5 rounded-input border px-4 font-semibold transition-colors ${
          done ? "border-action bg-action text-on-action" : "border-input-line text-link hover:bg-surface-2"
        }`}
      >
        <CircleCheck aria-hidden size={21} strokeWidth={1.8} />
        {done ? "Terlaksana" : "Tandai terlaksana"}
      </button>
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </div>
  );
}
