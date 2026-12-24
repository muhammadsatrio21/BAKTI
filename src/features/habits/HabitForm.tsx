"use client";

import Link from "next/link";
import { useState } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextInput } from "@/components/ui/TextInput";
import { saveHabit } from "./actions";
import { DAY_NAMES, EVERY_DAY, HABIT_KINDS, HABIT_TITLE_MAX, validateHabitTitle, type Habit } from "./config";

const KIND_OPTIONS = Object.entries(HABIT_KINDS).map(([value, { label }]) => ({ value, label }));
const DAY_OPTIONS = Object.fromEntries(DAY_NAMES.map((label, index) => [String(index), { label }]));

export function HabitForm({ habit }: { habit?: Habit }) {
  const [days, setDays] = useState((habit?.days ?? EVERY_DAY).map(String));
  const { state, isPending, formProps, field } = useAuthForm({
    action: saveHabit,
    initialValues: {
      title: habit?.title ?? "",
      kind: habit?.kind ?? "lainnya",
      remind_at: habit?.remind_at?.slice(0, 5) ?? "",
    } as Record<"title" | "kind" | "remind_at", string>,
    validators: { title: validateHabitTitle, kind: () => undefined, remind_at: () => undefined },
  });

  return (
    <form {...formProps} className="space-y-5">
      {habit && <input type="hidden" name="id" value={habit.id} />}
      <TextInput
        {...field("title")}
        label="Nama kebiasaan"
        placeholder="Misalnya merapikan kamar"
        maxLength={HABIT_TITLE_MAX}
      />
      <SelectInput {...field("kind")} label="Jenis" options={KIND_OPTIONS} />
      <ChipGroup
        name="days"
        label="Dilakukan setiap"
        type="checkbox"
        options={DAY_OPTIONS}
        value={days}
        error={days.length === 0 ? "Pilih minimal satu hari." : undefined}
        onToggle={(id, isChecked) =>
          setDays((current) => (isChecked ? [...current, id] : current.filter((day) => day !== id)))
        }
      />
      <div>
        <TextInput
          {...field("remind_at")}
          label="Ingatkan pukul (boleh kosong)"
          type="time"
          required={false}
          describedBy="remind-hint"
        />
        <p id="remind-hint" className="mt-2 text-sm text-muted">
          Pengingat muncul di HP jika{" "}
          <Link href="/settings#notifikasi" className="font-semibold text-link underline underline-offset-2">
            notifikasi
          </Link>{" "}
          menyala. Nama kebiasaan tidak tampil di layar kunci, kecuali kamu memilihnya di sana.
        </p>
      </div>
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} disabled={days.length === 0} loadingText="Menyimpan">
        Simpan kebiasaan
      </Button>
    </form>
  );
}
