"use client";

import { Check } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { Card, SectionTitle } from "@/components/ui/Card";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { setRamadanLog } from "./actions";
import { ACTIVITIES, type ActivityKind } from "./config";

type KindnessCardProps = { year: number; day: string; kinds: ActivityKind[]; done: ActivityKind[] };

/** Kebaikan harian bersama keluarga. Semuanya pilihan, tanpa XP dan tanpa teguran. */
export function KindnessCard({ year, day, kinds, done }: KindnessCardProps) {
  const [error, setError] = useState<string>();
  const [, startTransition] = useTransition();
  const [checked, setChecked] = useOptimistic(done);

  function toggle(kind: ActivityKind) {
    const isDone = checked.includes(kind);
    startTransition(async () => {
      setChecked(isDone ? checked.filter((item) => item !== kind) : [...checked, kind]);
      setError((await tryAction(() => setRamadanLog(year, day, kind, isDone ? 0 : 1))).error);
    });
  }

  return (
    <Card aria-labelledby="kebaikan">
      <SectionTitle id="kebaikan">Kebaikan bersama keluarga</SectionTitle>
      <p className="mt-1 text-muted">Pilih yang sempat kamu lakukan. Tidak harus semuanya.</p>
      {error && (
        <div className="mt-3">
          <FormAlert tone="error">{error}</FormAlert>
        </div>
      )}
      <ul className="mt-3 divide-y divide-line">
        {kinds.map((kind) => {
          const isDone = checked.includes(kind);
          return (
            <li key={kind}>
              <label className="flex min-h-13 cursor-pointer items-center gap-3 rounded-input py-1.5 has-focus-visible:outline-2 has-focus-visible:outline-action">
                <input type="checkbox" checked={isDone} onChange={() => toggle(kind)} className="sr-only" />
                <span
                  aria-hidden
                  className={`grid size-7 shrink-0 place-items-center rounded-lg border-[1.5px] transition-colors ${
                    isDone ? "border-action bg-action text-on-action" : "border-input-line"
                  }`}
                >
                  {isDone && <Check size={17} strokeWidth={3} className="animate-pop" />}
                </span>
                <span className="leading-snug font-semibold">{ACTIVITIES[kind].label}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
