"use client";

import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { updatePassword } from "@/lib/auth/actions";
import { validateNewPassword } from "@/lib/validations/auth";
import { AuthHeader } from "./AuthHeader";
import { FormStatus } from "./FormStatus";
import { useAuthForm } from "./useAuthForm";

export function ResetPasswordForm() {
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: updatePassword,
    initialValues: { password: "", confirmation: "" },
    validators: {
      password: validateNewPassword,
      confirmation: (value, all) => (value === all.password ? undefined : "Kata sandi belum sama."),
    },
  });

  return (
    <>
      <AuthHeader title="Buat Kata Sandi Baru" subtitle="Setelah tersimpan, masuk lagi dengan kata sandi ini." />

      <form {...formProps} className="space-y-5">
        <div>
          <PasswordInput
            {...field("password")}
            label="Kata sandi baru"
            placeholder="Buat kata sandi baru"
            autoComplete="new-password"
            describedBy="password-strength"
          />
          <PasswordStrength id="password-strength" value={values.password} />
        </div>
        <PasswordInput
          {...field("confirmation")}
          label="Ulangi kata sandi"
          placeholder="Ketik sekali lagi"
          autoComplete="new-password"
        />
        <FormStatus state={state} />
        <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
          Simpan kata sandi
        </Button>
      </form>
    </>
  );
}
