"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { sendAppreciation } from "./actions";
import { APPRECIATION_IDEAS, APPRECIATION_MAX, validateAppreciation } from "./config";

type AppreciationFormProps = { members: { id: string; name: string }[] };

export function AppreciationForm({ members }: AppreciationFormProps) {
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: sendAppreciation,
    initialValues: { recipient: members.length === 1 ? members[0].id : "", message: "" },
    validators: { recipient: (value) => (value ? undefined : "Pilih penerima."), message: validateAppreciation },
  });
  const message = field("message");

  return (
    <form {...formProps} className="space-y-4">
      <SelectInput
        {...field("recipient")}
        label="Untuk"
        placeholder="Pilih anggota"
        options={members.map(({ id, name }) => ({ value: id, label: name }))}
      />
      <TextArea {...message} label="Apresiasi" rows={3} maxLength={APPRECIATION_MAX} />
      <div role="group" aria-label="Contoh kalimat" className="flex flex-wrap gap-2">
        {APPRECIATION_IDEAS.map((idea) => (
          <button
            key={idea}
            type="button"
            aria-pressed={values.message === idea}
            onClick={() => message.onChange({ target: { value: idea } })}
            className="min-h-11 rounded-button border border-line px-3.5 py-2 text-left text-[0.9375rem] leading-snug transition-colors hover:border-input-line aria-pressed:border-action aria-pressed:bg-primary-soft"
          >
            {idea}
          </button>
        ))}
      </div>
      <p className="text-sm text-muted">Semua anggota ruang ini bisa membacanya.</p>
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Mengirim">
        Kirim apresiasi
      </Button>
    </form>
  );
}
