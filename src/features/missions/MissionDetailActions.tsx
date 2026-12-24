"use client";

import { Check } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { setMissionDone, swapMission, type ActionResult } from "./actions";

export function MissionDetailActions({ id, isDone, xp }: { id: string; isDone: boolean; xp: number }) {
  const [error, setError] = useState<string>();
  const [running, setRunning] = useState<"done" | "swap">();
  const [isPending, startTransition] = useTransition();

  function run(name: "done" | "swap", action: () => Promise<ActionResult>) {
    setRunning(name);
    startTransition(async () => {
      const result = await tryAction(action);
      setError(result?.error);
    });
  }

  return (
    <div className="space-y-3">
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {isDone ? (
        <>
          <FormAlert tone="success">Misi ini sudah selesai. {xp} XP masuk ke perjalananmu.</FormAlert>
          <Button
            variant="secondary"
            onClick={() => run("done", () => setMissionDone(id, false))}
            isLoading={isPending}
            loadingText="Membatalkan"
          >
            Batalkan tanda selesai
          </Button>
        </>
      ) : (
        <>
          <Button
            onClick={() => run("done", () => setMissionDone(id, true))}
            isLoading={isPending && running === "done"}
            loadingText="Menyimpan"
            disabled={isPending}
          >
            <Check aria-hidden size={20} />
            Selesaikan misi
          </Button>
          <Button
            variant="secondary"
            onClick={() => run("swap", () => swapMission(id))}
            isLoading={isPending && running === "swap"}
            loadingText="Mencari misi lain"
            disabled={isPending}
          >
            Ganti misi ini
          </Button>
          <p className="text-center text-sm text-muted">Belum sempat hari ini? Tidak apa-apa. XP-mu tidak berkurang.</p>
        </>
      )}
    </div>
  );
}
