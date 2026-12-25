"use client";

import { Minus, Plus } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { FormAlert } from "@/components/ui/FormAlert";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TextInput } from "@/components/ui/TextInput";
import { tryAction } from "@/lib/tryAction";
import { addGoal, changeGoalProgress, deleteGoal } from "./actions";
import { validateTarget, validateTitle } from "./config";
import type { Goal } from "./data";

export function GoalForm() {
  const { state, isPending, formProps, field } = useAuthForm({
    action: addGoal,
    initialValues: { goal_title: "", goal_target: "4" },
    validators: { goal_title: validateTitle, goal_target: validateTarget },
  });

  return (
    <form {...formProps} className="space-y-4">
      <TextInput {...field("goal_title")} label="Target" placeholder="Misalnya makan malam bersama" maxLength={80} />
      <TextInput {...field("goal_target")} label="Berapa kali" type="number" inputMode="numeric" min={1} max={100} />
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        Simpan target
      </Button>
    </form>
  );
}

export function GoalCard({ goal, canDelete }: { goal: Goal; canDelete: boolean }) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [progress, setProgress] = useOptimistic(goal.progress);
  const isReached = progress >= goal.target;

  function change(amount: 1 | -1) {
    startTransition(async () => {
      setProgress(progress + amount);
      setError((await tryAction(() => changeGoalProgress(goal.id, amount))).error);
    });
  }

  const round =
    "grid size-11 shrink-0 place-items-center rounded-full border border-input-line text-link transition-colors hover:bg-surface-2 disabled:opacity-40";
  return (
    <li className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold break-words">{goal.title}</h3>
          <p aria-live="polite" className="text-[0.9375rem] text-muted">
            {isReached ? "Tercapai bersama" : `${progress} dari ${goal.target} kali`}
          </p>
        </div>
        <button
          type="button"
          aria-label={`Kurangi satu: ${goal.title}`}
          disabled={isPending || progress <= 0}
          onClick={() => change(-1)}
          className={round}
        >
          <Minus aria-hidden size={19} />
        </button>
        <button
          type="button"
          aria-label={`Tambah satu: ${goal.title}`}
          disabled={isPending || isReached}
          onClick={() => change(1)}
          className={round}
        >
          <Plus aria-hidden size={19} />
        </button>
      </div>
      <ProgressBar className="mt-3" percent={Math.round((progress / goal.target) * 100)} label={goal.title} />
      {error && (
        <div className="mt-3">
          <FormAlert tone="error">{error}</FormAlert>
        </div>
      )}
      {canDelete && (
        <div className="mt-1 -mb-2">
          <ConfirmAction
            label="Hapus target"
            question={`Target "${goal.title}" akan dihapus untuk semua anggota.`}
            confirmLabel="Hapus"
            action={deleteGoal.bind(null, goal.id)}
          />
        </div>
      )}
    </li>
  );
}
