"use client";

import { Check, ChevronRight, Clock } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { CATEGORY_ICONS } from "@/features/missions/categoryIcons";
import { tryAction } from "@/lib/tryAction";
import { completeChallengeDay, startChallenge, swapChallengeMission } from "./actions";
import type { ChallengeDay } from "./data";

type Result = { error?: string };

/** Menjalankan satu aksi server, dengan status memuat dan pesan kesalahan. */
function useServerAction() {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const run = (action: () => Promise<Result>) =>
    startTransition(async () => {
      setError((await tryAction(action)).error);
    });
  return { error, isPending, run };
}

export function ChallengeMission({ mission }: { mission: ChallengeDay["mission"] }) {
  const [isOpen, setIsOpen] = useState(false);
  const { error, isPending, run } = useServerAction();
  const Icon = CATEGORY_ICONS[mission.category];

  return (
    <>
      <div className="flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-surface text-link">
          <Icon aria-hidden size={30} strokeWidth={1.6} />
        </span>
        <h3 className="border-l border-line pl-4 text-lg leading-snug font-semibold">{mission.title}</h3>
      </div>

      {isOpen && (
        <div className="space-y-3 leading-relaxed">
          <p>{mission.description}</p>
          <p className="text-muted">{mission.benefit}</p>
          <p className="flex items-center gap-1.5 text-[0.9375rem] text-muted">
            <Clock aria-hidden size={17} />
            Sekitar {mission.minutes} menit
          </p>
        </div>
      )}
      {error && <FormAlert tone="error">{error}</FormAlert>}

      {isOpen ? (
        <div className="space-y-2.5">
          <Button onClick={() => run(completeChallengeDay)} isLoading={isPending} loadingText="Menyimpan">
            <Check aria-hidden size={20} />
            Tandai selesai
          </Button>
          <Button variant="secondary" onClick={() => run(swapChallengeMission)} disabled={isPending}>
            Ganti misi ini
          </Button>
        </div>
      ) : (
        <Button onClick={() => setIsOpen(true)} aria-expanded={false}>
          Mulai misi
          <ChevronRight aria-hidden size={20} />
        </Button>
      )}
    </>
  );
}

export function StartChallengeButton({ label }: { label: string }) {
  const { error, isPending, run } = useServerAction();
  return (
    <div className="space-y-3">
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <Button onClick={() => run(startChallenge)} isLoading={isPending} loadingText="Menyiapkan">
        {label}
      </Button>
    </div>
  );
}
