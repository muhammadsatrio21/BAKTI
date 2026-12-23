"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { TextInput } from "@/components/ui/TextInput";
import { addDays } from "@/lib/dates";
import { addInitiative } from "./actions";
import { CATEGORIES, INITIATIVE_TITLE_MAX, validateInitiativeNote, validateInitiativeTitle } from "./config";

const CATEGORY_OPTIONS = Object.entries(CATEGORIES).map(([value, { label }]) => ({ value, label }));

/** `canShare` hanya aktif untuk anak yang terhubung dengan wali. */
export function InitiativeForm({ today, canShare }: { today: string; canShare: boolean }) {
  const { state, isPending, formProps, field, checkbox } = useAuthForm({
    action: addInitiative,
    initialValues: { title: "", category: "", happened_on: today, note: "", is_shared: "" },
    validators: {
      title: validateInitiativeTitle,
      category: (value) => (value ? undefined : "Pilih kategori."),
      happened_on: (value) => (value ? undefined : "Pilih tanggal."),
      note: validateInitiativeNote,
      is_shared: () => undefined,
    },
  });

  return (
    <form {...formProps} className="space-y-5">
      <TextInput
        {...field("title")}
        label="Kebaikan yang kamu lakukan"
        placeholder="Misalnya menyapu halaman"
        maxLength={INITIATIVE_TITLE_MAX}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectInput {...field("category")} label="Kategori" placeholder="Pilih kategori" options={CATEGORY_OPTIONS} />
        <TextInput {...field("happened_on")} label="Tanggal" type="date" min={addDays(today, -7)} max={today} />
      </div>
      <TextArea {...field("note")} label="Catatan (boleh kosong)" required={false} />
      {canShare ? (
        <Checkbox {...checkbox("is_shared")} required={false}>
          Bagikan catatan ini kepada wali
        </Checkbox>
      ) : (
        <p className="text-sm text-muted">Catatan ini hanya bisa dibaca olehmu.</p>
      )}
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        Simpan kebaikan
      </Button>
    </form>
  );
}
