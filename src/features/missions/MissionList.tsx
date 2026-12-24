"use client";

import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { setMissionDone } from "./actions";
import { CATEGORY_ICONS } from "./categoryIcons";
import type { Mission } from "./data";
import { XpBadge } from "./XpBadge";

/** "compact" = baris ringkas di Beranda, "detailed" = kartu dengan penjelasan di halaman Misi. */
export function MissionList({ missions, variant }: { missions: Mission[]; variant: "compact" | "detailed" }) {
  const [error, setError] = useState<string>();

  return (
    <div className="space-y-3">
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <ul className="space-y-3">
        {missions.map((mission) => (
          <MissionItem key={mission.id} mission={mission} variant={variant} onError={setError} />
        ))}
      </ul>
    </div>
  );
}

type MissionItemProps = {
  mission: Mission;
  variant: "compact" | "detailed";
  onError: (message: string | undefined) => void;
};

function MissionItem({ mission, variant, onError }: MissionItemProps) {
  const [isPending, startTransition] = useTransition();
  // Centang langsung berubah, lalu kembali sendiri jika server menolak.
  const [isDone, setIsDone] = useOptimistic(mission.status === "completed");
  const Icon = CATEGORY_ICONS[mission.category];
  const isDetailed = variant === "detailed";

  function toggle() {
    const next = !isDone;
    startTransition(async () => {
      setIsDone(next);
      const result = await setMissionDone(mission.id, next);
      onError(result.error);
    });
  }

  return (
    <li
      className={`flex items-center gap-3 rounded-card border border-line pr-2 pl-4 shadow-card transition-colors ${
        isDone ? "bg-primary-soft" : "bg-surface"
      } ${isDetailed ? "py-4 md:gap-5 md:pr-4 md:pl-5" : "py-2 md:pr-3"}`}
    >
      {isDetailed ? (
        <span
          className={`grid size-12 shrink-0 place-items-center rounded-card text-link transition-colors md:size-16 ${
            isDone ? "bg-surface" : "bg-primary-soft"
          }`}
        >
          <Icon aria-hidden strokeWidth={1.6} className="size-6.5 md:size-8" />
        </span>
      ) : (
        <>
          <Icon aria-hidden size={26} strokeWidth={1.6} className="shrink-0 text-link" />
          <span aria-hidden className="h-8 w-px shrink-0 bg-line" />
        </>
      )}

      <div className="min-w-0 flex-1">
        {isDetailed ? (
          <h2 className="font-heading text-[17px] leading-snug font-semibold md:text-lg">{mission.title}</h2>
        ) : (
          <Link
            href={`/missions/${mission.id}`}
            className="flex min-h-11 items-center rounded-md leading-snug font-semibold underline-offset-4 hover:underline"
          >
            {mission.title}
          </Link>
        )}
        {isDetailed && (
          <>
            <p className="mt-1 text-[15px] leading-snug text-muted">{mission.description}</p>
            <div className="mt-2 flex items-center gap-3">
              <XpBadge xp={mission.xp} />
              <Link
                href={`/missions/${mission.id}`}
                aria-label={`Rincian misi ${mission.title}`}
                className="inline-flex min-h-11 items-center gap-0.5 rounded-md px-1 text-[15px] font-semibold text-link underline-offset-4 hover:underline"
              >
                Rincian
                <ChevronRight aria-hidden size={17} />
              </Link>
            </div>
          </>
        )}
      </div>

      {!isDetailed && <XpBadge xp={mission.xp} />}
      <button
        type="button"
        role="checkbox"
        aria-checked={isDone}
        aria-label={`Selesai: ${mission.title}`}
        disabled={isPending}
        onClick={toggle}
        className="group grid size-12 shrink-0 place-items-center rounded-input"
      >
        <span
          className={`grid size-7 place-items-center rounded-lg border-[1.5px] transition-[background-color,border-color,transform] duration-200 group-active:scale-90 ${
            isDone ? "border-action bg-action text-on-action" : "border-input-line bg-surface group-hover:border-action"
          }`}
        >
          {isDone && <Check aria-hidden size={18} strokeWidth={3} className="animate-pop" />}
        </span>
      </button>
    </li>
  );
}
