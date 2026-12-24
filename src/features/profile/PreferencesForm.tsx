"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { CheckboxCards } from "@/components/ui/CheckboxCards";
import { FormAlert } from "@/components/ui/FormAlert";
import { SelectInput } from "@/components/ui/SelectInput";
import { tryFormAction } from "@/lib/tryAction";
import { savePreferences } from "./actions";
import {
  GOALS,
  MODES,
  isModeForAge,
  requireOption,
  type AgeGroup,
  type ContentPreference,
  type Goal,
  type Mode,
} from "./options";

type PreferencesFormProps = {
  source: "onboarding" | "settings";
  ageGroup: AgeGroup;
  content: ContentPreference;
  initial: { mode: Mode; goals: readonly Goal[] };
};

const skip = tryFormAction(savePreferences);

/** Peran dan tujuan. Keduanya opsional. */
export function PreferencesForm({ source, ageGroup, content, initial }: PreferencesFormProps) {
  const { state, isPending, formProps, field } = useAuthForm({
    action: savePreferences,
    initialValues: { mode: initial.mode as string },
    validators: { mode: requireOption(MODES, "Pilih peran.") },
  });
  const [skipState, skipAction, isSkipping] = useActionState(skip, { status: "idle" });
  const isOnboarding = source === "onboarding";

  const modes = (Object.keys(MODES) as Mode[])
    .filter((mode) => isModeForAge(mode, ageGroup))
    .map((mode) => ({ value: mode, label: MODES[mode].label }));
  // Misi bernuansa ibadah hanya ada di konten Islami, jadi tujuannya juga hanya ditawarkan di sana.
  const goals = Object.fromEntries(
    Object.entries(GOALS).filter(([goal]) => goal !== "ibadah" || content === "islamic"),
  );

  return (
    <>
      <form {...formProps} className="space-y-7">
        <input type="hidden" name="source" value={source} />
        <SelectInput {...field("mode")} label="Peranmu" options={modes} />
        <CheckboxCards
          name="goals"
          label="Apa yang ingin kamu capai?"
          hint="Boleh lebih dari satu. Misi yang sesuai akan lebih sering muncul."
          options={goals}
          defaultValues={initial.goals}
        />
        <FormStatus state={state} />
        {state.status === "success" && <FormAlert tone="success">{state.message}</FormAlert>}
        <Button type="submit" isLoading={isPending} disabled={isSkipping} loadingText="Menyimpan">
          {isOnboarding ? "Lanjutkan" : "Simpan perubahan"}
        </Button>
      </form>
      {isOnboarding && (
        <form action={skipAction} className="mt-3">
          <input type="hidden" name="source" value={source} />
          <input type="hidden" name="skip" value="1" />
          <FormStatus state={skipState} />
          <Button type="submit" variant="secondary" isLoading={isSkipping} disabled={isPending} loadingText="Melewati">
            Lewati
          </Button>
        </form>
      )}
    </>
  );
}
