"use client";

import { useState } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { validateCurrentPassword } from "@/lib/validations/auth";
import { deleteAccount } from "./actions";

export function DeleteAccountForm() {
  const [isOpen, setIsOpen] = useState(false);
  const { state, isPending, formProps, field } = useAuthForm({
    action: deleteAccount,
    initialValues: { delete_password: "" },
    validators: { delete_password: validateCurrentPassword },
  });

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="-ml-2 min-h-11 rounded-md px-2 font-semibold text-danger underline-offset-4 hover:underline"
      >
        Hapus akun
      </button>
    );
  }

  return (
    <form {...formProps} className="space-y-4 rounded-input bg-surface-2 p-4">
      <p className="text-[0.9375rem]">
        Akun, misi, XP, dan semua catatanmu akan dihapus permanen. Akun anak yang kamu dampingi ikut terkunci sampai ada wali
        lain yang menyetujui.
      </p>
      <PasswordInput {...field("delete_password")} label="Kata sandi untuk konfirmasi" autoComplete="current-password" />
      <FormStatus state={state} />
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Button variant="secondary" onClick={() => setIsOpen(false)} disabled={isPending}>
          Batal
        </Button>
        <Button type="submit" variant="danger" isLoading={isPending} loadingText="Menghapus">
          Hapus permanen
        </Button>
      </div>
    </form>
  );
}
