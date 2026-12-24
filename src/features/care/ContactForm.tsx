"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/TextInput";
import { addContact } from "./actions";
import { validateContactLabel, validatePhone } from "./config";

export function ContactForm() {
  const { state, isPending, formProps, field } = useAuthForm({
    action: addContact,
    initialValues: { label: "", phone: "" },
    validators: { label: validateContactLabel, phone: validatePhone },
  });

  return (
    <form {...formProps} className="space-y-5">
      <TextInput {...field("label")} label="Nama panggilan" placeholder="Misalnya Ibu" maxLength={40} />
      <TextInput {...field("phone")} label="Nomor telepon" placeholder="0812 3456 7890" type="tel" inputMode="tel" />
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        Simpan kontak
      </Button>
    </form>
  );
}
