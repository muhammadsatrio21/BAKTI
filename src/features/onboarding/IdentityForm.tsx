"use client";

import { GraduationCap, HeartHandshake, School, Sprout, UserRound } from "lucide-react";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { RadioCards } from "@/components/ui/RadioCards";
import { saveIdentity } from "@/features/profile/actions";
import { AGE_GROUPS, MODES, requireOption, validateAgeForMode } from "@/features/profile/options";

const MODE_ICONS = {
  individual: UserRound,
  child: Sprout,
  guardian: HeartHandshake,
  student: GraduationCap,
  educator: School,
};

/** Langkah 1. Belum meminta data lain, karena usia menentukan perlu tidaknya izin wali. */
export function IdentityForm() {
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: saveIdentity,
    initialValues: { mode: "", age_group: "" },
    validators: {
      mode: requireOption(MODES, "Pilih mode penggunaan."),
      age_group: (value, { mode }) => validateAgeForMode(value, mode),
    },
  });
  const isMinor = values.age_group === "under_13" || values.age_group === "teen";

  return (
    <>
      <AuthHeader title="Siapa yang memakai bhakti?" subtitle="Pilihan ini membantu kami menyiapkan misi yang pas." />
      <form {...formProps} className="space-y-7">
        <RadioCards {...field("mode")} label="Mode penggunaan" options={MODES} icons={MODE_ICONS} />
        <RadioCards
          {...field("age_group")}
          label="Kelompok usia"
          hint="Kami tidak meminta tanggal lahir."
          options={AGE_GROUPS}
        />
        {isMinor && (
          <FormAlert tone="notice">
            Untuk usia di bawah 18 tahun, orang tua atau wali perlu menyetujui dulu. Langkahnya muncul setelah ini.
          </FormAlert>
        )}
        <p className="text-sm text-muted">Periksa lagi pilihanmu, karena keduanya tidak bisa diubah setelah disimpan.</p>
        <FormStatus state={state} />
        <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
          Lanjutkan
        </Button>
      </form>
    </>
  );
}
