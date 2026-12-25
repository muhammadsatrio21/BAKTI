"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { SelectInput } from "@/components/ui/SelectInput";
import { getAgeLabel, type AgeGroup } from "@/features/profile/options";
import { tryAction } from "@/lib/tryAction";
import { setChildAgeGroup } from "./actions";

const OPTIONS = [
  { value: "under_13", label: getAgeLabel("under_13") },
  { value: "teen", label: getAgeLabel("teen") },
  { value: "adult", label: "18 tahun ke atas" },
];

/** Wali memperbarui usia anak. Anak sendiri tidak bisa melakukannya. */
export function ChildAgeForm({ childId, name, current }: { childId: string; name: string; current: AgeGroup }) {
  const [isOpen, setIsOpen] = useState(false);
  const [age, setAge] = useState<string>(current);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function save() {
    startTransition(async () => setError((await tryAction(() => setChildAgeGroup(childId, age))).error));
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-1 -ml-2 mr-3 inline-flex min-h-11 items-center rounded-md px-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
      >
        Ganti kelompok usia
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={`Ganti kelompok usia ${name}`}
      className="mt-3 space-y-3 rounded-input bg-surface-2 p-4"
    >
      <SelectInput
        name={`usia-${childId}`}
        label="Kelompok usia"
        options={OPTIONS}
        value={age}
        onChange={(event) => setAge(event.target.value)}
      />
      {age === "adult" && (
        <FormAlert tone="notice">
          Akun {name} akan berdiri sendiri. Kamu tidak lagi melihat ringkasan dan catatannya, dan ini tidak bisa
          dibatalkan dari akunmu.
        </FormAlert>
      )}
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Button variant="secondary" onClick={() => setIsOpen(false)} disabled={isPending}>
          Batal
        </Button>
        <Button onClick={save} isLoading={isPending} disabled={age === current}>
          Simpan
        </Button>
      </div>
    </div>
  );
}
