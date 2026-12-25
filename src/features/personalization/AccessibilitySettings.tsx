"use client";

import { useOptimistic, useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { saveAccessibility } from "@/features/profile/actions";
import { MOTIONS, TEXT_SIZES, type Motion, type TextSize } from "@/features/profile/options";
import { tryAction } from "@/lib/tryAction";

type Values = { textSize: TextSize; motion: Motion };

/** Ukuran teks dan animasi. Halaman menyesuaikan begitu tersimpan. Tersedia untuk semua usia. */
export function AccessibilitySettings({ initial }: { initial: Values }) {
  const [error, setError] = useState<string>();
  const [, startTransition] = useTransition();
  const [values, setValues] = useOptimistic(initial);

  function save(change: Partial<Values>) {
    const next = { ...values, ...change };
    startTransition(async () => {
      setValues(next);
      setError((await tryAction(() => saveAccessibility(next.textSize, next.motion))).error);
    });
  }

  return (
    <div className="space-y-6">
      <SegmentedControl
        name="ukuran-teks"
        label="Ukuran teks dan tombol"
        options={TEXT_SIZES}
        value={values.textSize}
        onChange={(textSize) => save({ textSize: textSize as TextSize })}
      />
      <div>
        <SegmentedControl
          name="animasi"
          label="Animasi"
          options={MOTIONS}
          value={values.motion}
          onChange={(motion) => save({ motion: motion as Motion })}
        />
        <p className="mt-2 text-sm text-muted">
          Minimal menghilangkan animasi pembuka. Dikurangi menghilangkan hampir semua gerakan.
        </p>
      </div>
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </div>
  );
}
