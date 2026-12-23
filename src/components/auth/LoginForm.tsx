"use client";

import { Button } from "@/components/ui/Button";
import { EmailInput } from "@/components/ui/EmailInput";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { login } from "@/lib/auth/actions";
import { validateCurrentPassword, validateEmail } from "@/lib/validations/auth";
import { AuthHeader } from "./AuthHeader";
import { AuthFooter, AuthLink } from "./AuthLink";
import { FormStatus } from "./FormStatus";
import { useAuthForm } from "./useAuthForm";

export function LoginForm() {
  const { state, isPending, formProps, field } = useAuthForm({
    action: login,
    initialValues: { email: "", password: "" },
    validators: { email: validateEmail, password: validateCurrentPassword },
  });

  return (
    <>
      <AuthHeader title="Masuk" subtitle="Selamat datang kembali." />

      <form {...formProps}>
        <div className="space-y-5">
          <EmailInput {...field("email")} autoComplete="username" />
          <PasswordInput
            {...field("password")}
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
          />
        </div>

        <div className="mt-1 mb-5 text-right">
          <AuthLink href="/forgot-password">Lupa kata sandi?</AuthLink>
        </div>

        <div className="space-y-4">
          <FormStatus state={state} />
          <Button type="submit" isLoading={isPending} loadingText="Sedang masuk">
            Masuk
          </Button>
        </div>
      </form>

      <AuthFooter text="Belum punya akun?" linkText="Daftar" href="/register" />
    </>
  );
}
