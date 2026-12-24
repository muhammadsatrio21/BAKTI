"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Card } from "@/components/ui/Card";
import { FormAlert } from "@/components/ui/FormAlert";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SelectInput } from "@/components/ui/SelectInput";
import { tryAction } from "@/lib/tryAction";
import { setWeeklyTarget } from "./actions";

const OPTIONS = [
  { value: "0", label: "Tanpa target" },
  ...[1, 2, 3, 4, 5, 6, 7].map((days) => ({ value: String(days), label: `${days} hari sepekan` })),
];

/** Target pribadi. Belum tercapai tidak pernah disebut gagal. */
export function TargetCard({ target, activeDays }: { target: number | null; activeDays: number }) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [value, setValue] = useOptimistic(target ?? 0);

  function change(next: number) {
    startTransition(async () => {
      setValue(next);
      setError((await tryAction(() => setWeeklyTarget(next))).error);
    });
  }

  return (
    <Card aria-labelledby="target">
      <h2 id="target" className="font-heading text-lg font-semibold">
        Target pribadi
      </h2>
      {value > 0 ? (
        <>
          <p className="mt-2">
            {activeDays} dari {value} hari ada kegiatan pekan ini
          </p>
          <ProgressBar
            percent={Math.round((Math.min(activeDays, value) / value) * 100)}
            label="Target pekan ini"
            className="mt-2.5"
          />
          {activeDays >= value && <p className="mt-2.5 font-semibold text-success">Targetmu pekan ini tercapai.</p>}
        </>
      ) : (
        <p className="mt-1 text-[0.9375rem] text-muted">Berapa hari dalam sepekan kamu ingin berkegiatan?</p>
      )}
      <div className="mt-4">
        <SelectInput
          name="weekly_target"
          label="Pilih target"
          options={OPTIONS}
          value={String(value)}
          disabled={isPending}
          onChange={(event) => change(Number(event.target.value))}
        />
      </div>
      {error && (
        <div className="mt-3">
          <FormAlert tone="error">{error}</FormAlert>
        </div>
      )}
    </Card>
  );
}
