"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { TextInput } from "@/components/ui/TextInput";
import { renameFamily } from "./actions";
import { validateFamilyName } from "./config";

export function RenameForm({ id, name }: { id: string; name: string }) {
  const { state, isPending, formProps, field } = useAuthForm({
    action: renameFamily,
    initialValues: { family_name: name },
    validators: { family_name: validateFamilyName },
  });

  return (
    <form {...formProps} className="space-y-4">
      <input type="hidden" name="family_id" value={id} />
      <TextInput {...field("family_name")} label="Nama ruang" autoComplete="off" maxLength={40} />
      <FormStatus state={state} />
      {state.status === "success" && <FormAlert tone="success">{state.message}</FormAlert>}
      <Button type="submit" variant="secondary" isLoading={isPending} loadingText="Menyimpan">
        Simpan nama
      </Button>
    </form>
  );
}
