"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { AgeGroupCards } from "@/features/personalization/AgeGroupCards";
import { saveAgeGroup } from "@/features/profile/actions";
import { AGE_GROUPS, isGrownUp, requireOption, type AgeGroup } from "@/features/profile/options";

/** Langkah 1. Belum meminta data lain, karena usia menentukan perlu tidaknya izin wali. */
export function AgeGroupForm() {
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: saveAgeGroup,
    initialValues: { age_group: "" },
    validators: { age_group: requireOption(AGE_GROUPS, "Pilih kelompok usiamu.") },
  });
  const isMinor = values.age_group !== "" && !isGrownUp(values.age_group as AgeGroup);
  const { value, error, onChange } = field("age_group");

  return (
    <>
      <header className="mb-7 text-center">
        <h1 className="font-heading text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-[2.375rem]">
          Sesuaikan pengalamanmu
        </h1>
        <p className="mx-auto mt-2 max-w-md text-[1.0625rem] leading-relaxed text-pretty text-muted">
          Pilih kelompok usiamu agar misi dan fitur lebih sesuai.
        </p>
      </header>
      <form {...formProps} className="space-y-5">
        <AgeGroupCards value={value} error={error} onChange={onChange} />
        <p className="text-center text-[0.9375rem] text-muted">Usia dapat diubah di Pengaturan.</p>
        <div className="mx-auto max-w-[480px] space-y-5">
          <FormAlert tone="notice">
            {isMinor
              ? "Untuk usia di bawah 18 tahun, orang tua atau wali perlu menyetujui dulu. Langkahnya muncul setelah ini."
              : "Anak memerlukan pendampingan wali. Untuk anak di bawah 6 tahun, pakai akun orang tua dan ikuti kegiatannya bersama."}
          </FormAlert>
          <FormStatus state={state} />
          <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
            Lanjutkan
          </Button>
        </div>
      </form>
    </>
  );
}
