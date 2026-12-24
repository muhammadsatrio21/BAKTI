"use client";

import { useOptimistic, useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { Switch } from "@/components/ui/Switch";
import { tryAction } from "@/lib/tryAction";

type ReminderToggleProps = {
  label: string;
  isOn: boolean;
  action: (isOn: boolean) => Promise<{ error?: string }>;
};

export function ReminderToggle({ label, isOn, action }: ReminderToggleProps) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [checked, setChecked] = useOptimistic(isOn);

  function toggle() {
    const next = !checked;
    startTransition(async () => {
      setChecked(next);
      setError((await tryAction(() => action(next))).error);
    });
  }

  return (
    <>
      <Switch label={label} checked={checked} disabled={isPending} onClick={toggle} />
      {error && (
        <div className="basis-full">
          <FormAlert tone="error">{error}</FormAlert>
        </div>
      )}
    </>
  );
}
