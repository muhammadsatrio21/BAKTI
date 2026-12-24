"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { TextInput } from "@/components/ui/TextInput";
import { saveReminder } from "./actions";
import type { Reminder } from "./agenda";
import { KINDS, REPEATS, validateReminderNote, validateReminderTitle, validateTime, type ReminderKind } from "./config";

const REPEAT_OPTIONS = Object.entries(REPEATS).map(([value, { label }]) => ({ value, label }));

type ReminderFormProps = { kind: ReminderKind; startsOn: string; reminder?: Reminder };

export function ReminderForm({ kind, startsOn, reminder }: ReminderFormProps) {
  const { titleLabel, placeholder, defaults } = KINDS[kind];
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: saveReminder,
    initialValues: {
      title: reminder?.title ?? defaults.title,
      at_time: reminder?.at_time.slice(0, 5) ?? defaults.at_time,
      repeats: reminder?.repeats ?? defaults.repeats,
      starts_on: reminder?.starts_on ?? startsOn,
      ends_on: reminder?.ends_on ?? "",
      note: reminder?.note ?? "",
    } as Record<"title" | "at_time" | "repeats" | "starts_on" | "ends_on" | "note", string>,
    validators: {
      title: validateReminderTitle,
      at_time: validateTime,
      repeats: () => undefined,
      starts_on: (value) => (value ? undefined : "Pilih tanggal."),
      ends_on: (value, all) =>
        value && all.repeats !== "once" && value < all.starts_on ? "Pilih tanggal setelah tanggal mulai." : undefined,
      note: validateReminderNote,
    },
  });
  const isOnce = values.repeats === "once";

  return (
    <form {...formProps} className="space-y-5">
      <input type="hidden" name="kind" value={kind} />
      {reminder && <input type="hidden" name="id" value={reminder.id} />}
      <TextInput {...field("title")} label={titleLabel} placeholder={placeholder} maxLength={80} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextInput {...field("at_time")} label="Jam" type="time" />
        <SelectInput {...field("repeats")} label="Pengulangan" options={REPEAT_OPTIONS} />
        <TextInput {...field("starts_on")} label={isOnce ? "Tanggal" : "Mulai tanggal"} type="date" />
        {!isOnce && (
          <TextInput
            {...field("ends_on")}
            label="Sampai tanggal (boleh kosong)"
            type="date"
            min={values.starts_on}
            required={false}
          />
        )}
      </div>
      <TextArea {...field("note")} label="Catatan (boleh kosong)" required={false} />
      {kind === "medicine" && (
        <p className="text-sm text-muted">
          Isi sesuai resep atau instruksi tenaga kesehatan. BHAKTI hanya mencatat jadwal, bukan memberi anjuran obat.
        </p>
      )}
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        Simpan pengingat
      </Button>
    </form>
  );
}
