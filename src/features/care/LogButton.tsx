"use client";

import { CircleCheck } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { setReminderLogged } from "./actions";

type LogButtonProps = { id: string; day: string; title: string; label: string; isLogged: boolean };

export function LogButton({ id, day, title, label, isLogged }: LogButtonProps) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [done, setDone] = useOptimistic(isLogged);

  function toggle() {
    const next = !done;
    startTransition(async () => {
      setDone(next);
      setError((await tryAction(() => setReminderLogged(id, day, next))).error);
    });
  }

  return (
    <div className="mt-4 space-y-3">
      <button
        type="button"
        aria-pressed={done}
        aria-label={`${label}: ${title}`}
        disabled={isPending}
        onClick={toggle}
        className={`flex min-h-12 w-full items-center justify-center gap-2.5 rounded-input border px-4 font-semibold transition-colors ${
          done ? "border-action bg-action text-on-action" : "border-input-line text-link hover:bg-surface-2"
        }`}
      >
        <CircleCheck aria-hidden size={21} strokeWidth={1.8} />
        {done ? "Sudah tercatat" : label}
      </button>
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </div>
  );
}
