"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormAlert } from "@/components/ui/FormAlert";
import { AgeGroupCards } from "@/features/personalization/AgeGroupCards";
import { changeAgeGroup } from "./actions";
import { AGE_GROUPS, isGrownUp, requireOption, type AgeGroup } from "./options";

/** Hanya untuk akun 18 tahun ke atas. Usia akun anak diganti oleh walinya di halaman Keluarga. */
export function AgeGroupSettings({ current }: { current: AgeGroup }) {
  const { values, state, isPending, formProps, field, checkbox } = useAuthForm({
    action: changeAgeGroup,
    initialValues: { age_group: current as string, understands_lock: "" },
    validators: {
      age_group: requireOption(AGE_GROUPS, "Pilih kelompok usia."),
      understands_lock: (value, { age_group }) =>
        !isGrownUp(age_group as AgeGroup) && value !== "on" ? "Centang untuk melanjutkan." : undefined,
    },
  });
  const isMinor = !isGrownUp(values.age_group as AgeGroup);
  const isChanged = values.age_group !== current;
  const { value, error, onChange } = field("age_group");

  return (
    <form {...formProps} className="space-y-5">
      <AgeGroupCards value={value} error={error} onChange={onChange} />
      {isMinor && (
        <Checkbox {...checkbox("understands_lock")}>
          Saya mengerti akun ini terkunci sampai orang tua atau wali menyetujui, dan setelah itu hanya wali yang bisa
          mengganti usianya.
        </Checkbox>
      )}
      <FormStatus state={state} />
      {state.status === "success" && !isChanged && <FormAlert tone="success">{state.message}</FormAlert>}
      {isChanged && (
        <Button type="submit" isLoading={isPending} loadingText="Mengganti">
          Ganti ke {AGE_GROUPS[values.age_group as AgeGroup].label}
        </Button>
      )}
    </form>
  );
}
