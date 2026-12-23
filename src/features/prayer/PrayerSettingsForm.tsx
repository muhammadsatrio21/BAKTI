"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { RadioCards } from "@/components/ui/RadioCards";
import { SelectInput } from "@/components/ui/SelectInput";
import { savePrayerSettings } from "@/features/profile/actions";
import { CITIES, TIMEZONE_LABELS } from "./cities";
import { PRAYER_METHODS } from "./times";

const CITY_OPTIONS = CITIES.map(({ id, name, timezone }) => ({ value: id, label: `${name} (${TIMEZONE_LABELS[timezone]})` }));

type PrayerSettingsFormProps = {
  source: "onboarding" | "settings";
  initial: { city: string; prayer_method: string };
};

export function PrayerSettingsForm({ source, initial }: PrayerSettingsFormProps) {
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: savePrayerSettings,
    initialValues: initial,
    validators: { city: () => undefined, prayer_method: () => undefined },
  });
  const isOnboarding = source === "onboarding";

  return (
    <form {...formProps} className="space-y-7">
      <input type="hidden" name="source" value={source} />
      <div>
        <SelectInput
          {...field("city")}
          label="Kota"
          placeholder={isOnboarding ? "Lewati dulu" : "Belum dipilih"}
          options={CITY_OPTIONS}
          required={false}
        />
        <p className="mt-2 text-sm text-muted">Pilih kota terdekat jika kotamu belum ada. GPS tidak dipakai.</p>
      </div>
      <RadioCards {...field("prayer_method")} label="Metode perhitungan" options={PRAYER_METHODS} />
      <FormStatus state={state} />
      {state.status === "success" && <FormAlert tone="success">{state.message}</FormAlert>}
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        {!isOnboarding ? "Simpan perubahan" : values.city ? "Lanjutkan" : "Lewati dan lanjutkan"}
      </Button>
    </form>
  );
}
