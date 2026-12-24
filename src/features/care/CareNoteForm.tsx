"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { TextArea } from "@/components/ui/TextArea";
import { addCareNote } from "./actions";
import { NOTE_MAX, validateCareNote } from "./config";

export function CareNoteForm() {
  const { state, isPending, formProps, field } = useAuthForm({
    action: addCareNote,
    initialValues: { body: "" },
    validators: { body: validateCareNote },
  });

  return (
    <form {...formProps} className="space-y-4">
      <TextArea {...field("body")} label="Catatan baru" rows={4} maxLength={NOTE_MAX} />
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        Simpan catatan
      </Button>
    </form>
  );
}
