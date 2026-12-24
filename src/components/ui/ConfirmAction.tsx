"use client";

import { useState, useTransition } from "react";
import { tryAction } from "@/lib/tryAction";
import { Button } from "./Button";
import { FormAlert } from "./FormAlert";

type ConfirmActionProps = {
  /** Teks tombol pembuka, misalnya "Hapus catatan". */
  label: string;
  question: string;
  confirmLabel: string;
  action: () => Promise<{ error?: string }>;
};

/** Tindakan yang tidak bisa dibatalkan selalu bertanya dulu, langsung di tempatnya. */
export function ConfirmAction({ label, question, confirmLabel, action }: ConfirmActionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await tryAction(action);
      setError(result.error);
      if (!result.error) setIsOpen(false);
    });
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="-ml-2 inline-flex min-h-11 items-center rounded-md px-2 text-[0.9375rem] font-semibold text-danger underline-offset-4 hover:underline"
      >
        {label}
      </button>
    );
  }

  return (
    <div role="group" aria-label={label} className="mt-2 space-y-3 rounded-input bg-surface-2 p-4">
      <p className="text-[0.9375rem]">{question}</p>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Button variant="secondary" autoFocus onClick={() => setIsOpen(false)} disabled={isPending}>
          Batal
        </Button>
        <Button variant="danger" onClick={confirm} isLoading={isPending}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}
