"use client";

import { Lock, LockOpen } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Switch } from "@/components/ui/Switch";
import { tryAction } from "@/lib/tryAction";
import { openCapsule, setCapsuleReminder } from "./actions";

type LockedCapsuleProps = { id: string; isReady: boolean; remind: boolean };

export function LockedCapsule({ id, isReady, remind }: LockedCapsuleProps) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const run = (action: () => Promise<{ error?: string }>) =>
    startTransition(async () => setError((await tryAction(action)).error));

  return (
    <div className="space-y-4">
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {isReady ? (
        <Button isLoading={isPending} loadingText="Membuka" onClick={() => run(() => openCapsule(id))}>
          <LockOpen aria-hidden size={19} /> Buka kapsul
        </Button>
      ) : (
        <>
          <p className="flex items-center gap-3 rounded-input bg-surface-2 px-4 py-3">
            <Lock aria-hidden size={19} className="shrink-0 text-link" />
            Isinya tersimpan dan baru tampil setelah kamu membukanya nanti.
          </p>
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">Ingatkan aku pada hari pembukaan</p>
            <Switch
              label="Ingatkan aku pada hari pembukaan"
              checked={remind}
              disabled={isPending}
              onClick={() => run(() => setCapsuleReminder(id, !remind))}
            />
          </div>
        </>
      )}
    </div>
  );
}
