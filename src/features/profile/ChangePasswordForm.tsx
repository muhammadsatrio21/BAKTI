"use client";

import { useActionState, useState } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { changePassword, sendMyResetLink } from "@/lib/auth/actions";
import { tryFormAction } from "@/lib/tryAction";
import { validateCurrentPassword, validateNewPassword } from "@/lib/validations/auth";

const sendReset = tryFormAction(sendMyResetLink);

export function ChangePasswordForm() {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        Ganti kata sandi
      </Button>
    );
  }
  // Dipisah agar isian kata sandi benar-benar hilang saat formulir ditutup.
  return <OpenForm onClose={() => setIsOpen(false)} />;
}

function OpenForm({ onClose }: { onClose: () => void }) {
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: changePassword,
    initialValues: { current_password: "", new_password: "", confirm_password: "" },
    validators: {
      current_password: validateCurrentPassword,
      new_password: validateNewPassword,
      confirm_password: (value, all) => (value === all.new_password ? undefined : "Kata sandi belum sama."),
    },
  });
  const [resetState, sendAction, isSending] = useActionState(sendReset, { status: "idle" });

  if (state.status === "success") return <FormAlert tone="success">{state.message}</FormAlert>;

  return (
    <div className="rounded-input bg-surface-2 p-4">
      <form {...formProps} className="space-y-4">
        <PasswordInput {...field("current_password")} label="Kata sandi saat ini" autoComplete="current-password" />
        <div>
          <PasswordInput
            {...field("new_password")}
            label="Kata sandi baru"
            autoComplete="new-password"
            describedBy="new-password-strength"
          />
          <PasswordStrength id="new-password-strength" value={values.new_password} />
        </div>
        <PasswordInput {...field("confirm_password")} label="Ulangi kata sandi baru" autoComplete="new-password" />
        <FormStatus state={state} />
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            Batal
          </Button>
          <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
            Simpan kata sandi
          </Button>
        </div>
      </form>

      <form action={sendAction} className="mt-3">
        <button
          type="submit"
          disabled={isSending}
          className="-ml-2 min-h-11 rounded-md px-2 text-left font-semibold text-link underline-offset-4 hover:underline disabled:opacity-75"
        >
          {isSending ? "Mengirim tautan" : "Lupa kata sandi saat ini? Kirim tautan ke emailku"}
        </button>
        {resetState.message && (
          <FormAlert tone={resetState.status === "demo" || resetState.status === "idle" ? "notice" : resetState.status}>
            {resetState.message}
          </FormAlert>
        )}
      </form>
    </div>
  );
}
