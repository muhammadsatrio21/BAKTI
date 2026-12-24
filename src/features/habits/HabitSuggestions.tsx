"use client";

import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { addSuggestedHabit } from "./actions";
import type { HabitKind, SuggestionId } from "./config";
import { HABIT_ICONS } from "./icons";

export function HabitSuggestions({ items }: { items: { id: SuggestionId; kind: HabitKind; title: string }[] }) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-3">
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <ul className="divide-y divide-line rounded-card border border-line bg-surface px-4 shadow-card">
        {items.map(({ id, kind, title }) => {
          const Icon = HABIT_ICONS[kind];
          return (
            <li key={id} className="flex min-h-14 items-center gap-3.5 py-1.5">
              <Icon aria-hidden size={23} strokeWidth={1.6} className="shrink-0 text-link" />
              <span className="min-w-0 flex-1 leading-snug font-semibold">{title}</span>
              <button
                type="button"
                aria-label={`Tambahkan ${title}`}
                disabled={isPending}
                onClick={() => startTransition(async () => setError((await tryAction(() => addSuggestedHabit(id))).error))}
                className="-mr-2 grid size-11 shrink-0 place-items-center rounded-input text-link transition-colors hover:bg-surface-2 disabled:opacity-60"
              >
                <Plus aria-hidden size={23} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
