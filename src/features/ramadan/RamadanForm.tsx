"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { RadioCards } from "@/components/ui/RadioCards";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextInput } from "@/components/ui/TextInput";
import { formatWeekdayLong } from "@/lib/dates";
import { saveRamadan } from "./actions";
import { PAGES_MAX, SAHUR_LEADS, type RamadanGoal } from "./config";

type RamadanFormProps = {
  /** Tiga pilihan tanggal 1 Ramadan. */
  startOptions: string[];
  /** Tanggal menurut perkiraan kalender. */
  estimate: string;
  goal?: RamadanGoal;
  /** Pengingat memerlukan kota untuk menghitung jamnya. */
  hasCity: boolean;
};

export function RamadanForm({ startOptions, estimate, goal, hasCity }: RamadanFormProps) {
  const { state, isPending, formProps, field, checkbox, values } = useAuthForm({
    action: saveRamadan,
    initialValues: {
      starts_on: goal?.starts_on ?? estimate,
      days: String(goal?.days ?? 30),
      pages_per_day: goal?.pages_per_day ? String(goal.pages_per_day) : "",
      sahur_lead: goal?.sahur_lead ? String(goal.sahur_lead) : "",
      iftar: goal?.hasIftarReminder ? "on" : "",
    } as Record<"starts_on" | "days" | "pages_per_day" | "sahur_lead" | "iftar", string>,
    validators: {
      starts_on: (value) => (value ? undefined : "Pilih tanggal 1 Ramadan."),
      days: () => undefined,
      pages_per_day: (value) =>
        !value || (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= PAGES_MAX)
          ? undefined
          : `Isi 1 sampai ${PAGES_MAX} halaman, atau kosongkan.`,
      sahur_lead: () => undefined,
      iftar: () => undefined,
    },
  });

  return (
    <form {...formProps} className="space-y-7">
      <RadioCards
        {...field("starts_on")}
        label="1 Ramadan"
        hint="Pilih sesuai pengumuman pemerintah atau organisasi yang kamu ikuti. Bisa diganti kapan saja."
        options={Object.fromEntries(
          startOptions.map((day) => [
            day,
            {
              label: `${formatWeekdayLong(day)} ${day.slice(0, 4)}`,
              ...(day === estimate && { description: "Perkiraan kalender, belum resmi" }),
            },
          ]),
        )}
      />
      <RadioCards
        {...field("days")}
        label="Lama Ramadan"
        layout="grid"
        hint="Biarkan 30 hari sampai tanggal Idulfitri diumumkan."
        options={{ 29: { label: "29 hari" }, 30: { label: "30 hari" } }}
      />
      <TextInput
        {...field("pages_per_day")}
        label="Target tilawah per hari, dalam halaman (boleh kosong)"
        type="number"
        inputMode="numeric"
        min={1}
        max={PAGES_MAX}
        placeholder="Misalnya 4"
        required={false}
      />
      <fieldset className="space-y-4">
        <legend className="mb-2 text-sm font-bold">Pengingat di HP</legend>
        {hasCity ? (
          <>
            <SelectInput
              {...field("sahur_lead")}
              label="Sahur, sebelum imsak"
              placeholder="Tidak diingatkan"
              options={Object.entries(SAHUR_LEADS).map(([value, { label }]) => ({
                value,
                label: `${label} sebelumnya`,
              }))}
              required={false}
            />
            <Checkbox {...checkbox("iftar")} required={false}>
              Ingatkan saat waktu berbuka tiba
            </Checkbox>
            {(values.sahur_lead || values.iftar) && (
              <p className="text-sm text-muted">
                Notifikasi HP perlu dinyalakan di Pengaturan. Kirimannya bisa terlambat sekitar satu menit.
              </p>
            )}
          </>
        ) : (
          <p className="text-muted">Pilih kotamu dulu di Pengaturan supaya jamnya bisa dihitung.</p>
        )}
      </fieldset>
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        Simpan
      </Button>
    </form>
  );
}
