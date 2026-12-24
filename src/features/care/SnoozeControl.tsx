"use client";

import { AlarmClock } from "lucide-react";
import { useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { cancelSnooze, snoozeReminder } from "./actions";
import { SNOOZES } from "./config";

type SnoozeControlProps = { id: string; day: string; title: string; isSnoozed: boolean };

const LINK =
  "inline-flex min-h-11 items-center gap-1.5 rounded-md text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline disabled:opacity-75";

/** Menunda pengingat untuk hari ini saja. */
export function SnoozeControl({ id, day, title, isSnoozed }: SnoozeControlProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<{ error?: string }>) {
    startTransition(async () => {
      const result = await tryAction(action);
      setError(result.error);
      if (!result.error) setIsOpen(false);
    });
  }

  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-x-4">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={`${isSnoozed ? "Tunda lagi" : "Tunda"} ${title}`}
          disabled={isPending}
          onClick={() => setIsOpen(!isOpen)}
          className={LINK}
        >
          <AlarmClock aria-hidden size={17} />
          {isSnoozed ? "Tunda lagi" : "Tunda"}
        </button>
        {isSnoozed && (
          <button
            type="button"
            aria-label={`Batalkan penundaan ${title}`}
            disabled={isPending}
            onClick={() => run(() => cancelSnooze(id, day))}
            className={LINK}
          >
            Kembali ke jam semula
          </button>
        )}
      </div>
      {isOpen && (
        <div
          role="group"
          aria-label={`Tunda ${title}`}
          className="mt-1 mb-2 grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-2"
        >
          {SNOOZES.map(({ minutes, label }) => (
            <button
              key={minutes}
              type="button"
              disabled={isPending}
              onClick={() => run(() => snoozeReminder(id, minutes))}
              className="min-h-11 rounded-input border border-input-line px-2 text-[0.9375rem] font-semibold text-link transition-colors hover:bg-surface-2 disabled:opacity-75"
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </div>
  );
}
