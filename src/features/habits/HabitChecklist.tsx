"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { setHabitDone } from "./actions";
import { describeDays, type Habit } from "./config";
import { HABIT_ICONS } from "./icons";

type HabitChecklistProps = {
  habits: Habit[];
  /** Id kebiasaan yang sudah ditandai pada `day`. */
  doneIds: string[];
  day: string;
  /** `false` untuk hari yang sudah terlalu lama: hanya bisa dilihat. */
  canEdit: boolean;
};

export function HabitChecklist({ habits, doneIds, day, canEdit }: HabitChecklistProps) {
  const [error, setError] = useState<string>();
  return (
    <div className="space-y-3">
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <ul className="space-y-3">
        {habits.map((habit) => (
          <HabitItem
            key={`${habit.id}:${day}`}
            habit={habit}
            day={day}
            isDone={doneIds.includes(habit.id)}
            canEdit={canEdit}
            onError={setError}
          />
        ))}
      </ul>
    </div>
  );
}

type HabitItemProps = {
  habit: Habit;
  day: string;
  isDone: boolean;
  canEdit: boolean;
  onError: (message: string | undefined) => void;
};

function HabitItem({ habit, day, isDone, canEdit, onError }: HabitItemProps) {
  const [isPending, startTransition] = useTransition();
  // Centang langsung berubah, lalu kembali sendiri jika server menolak.
  const [checked, setChecked] = useOptimistic(isDone);
  const Icon = HABIT_ICONS[habit.kind];

  function toggle() {
    const next = !checked;
    startTransition(async () => {
      setChecked(next);
      onError((await tryAction(() => setHabitDone(habit.id, day, next))).error);
    });
  }

  return (
    <li
      className={`flex items-center gap-3 rounded-card border border-line py-2.5 pr-2 pl-4 shadow-card transition-colors md:pr-3 ${
        checked ? "bg-primary-soft" : "bg-surface"
      }`}
    >
      <Icon aria-hidden size={26} strokeWidth={1.6} className="shrink-0 text-link" />
      <div className="min-w-0 flex-1">
        <Link
          href={`/missions/habits/${habit.id}`}
          className="flex min-h-11 flex-col justify-center rounded-md leading-snug underline-offset-4 hover:underline"
        >
          <span className="font-semibold break-words">{habit.title}</span>
          <span className="text-sm text-muted">{describeDays(habit.days)}</span>
        </Link>
      </div>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={`Sudah dilakukan: ${habit.title}`}
        disabled={isPending || !canEdit}
        onClick={toggle}
        className="group grid size-12 shrink-0 place-items-center rounded-input disabled:cursor-default"
      >
        <span
          className={`grid size-7.5 place-items-center rounded-lg border-[1.5px] transition-[background-color,border-color,transform] duration-200 group-active:scale-90 ${
            checked ? "border-action bg-action text-on-action" : "border-input-line bg-surface"
          } ${canEdit ? "" : "opacity-60"}`}
        >
          {checked && <Check aria-hidden size={18} strokeWidth={3} className="animate-pop" />}
        </span>
      </button>
    </li>
  );
}
