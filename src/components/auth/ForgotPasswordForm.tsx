"use client";

import { Button } from "@/components/ui/Button";
import { EmailInput } from "@/components/ui/EmailInput";
import { requestPasswordReset } from "@/lib/auth/actions";
import { validateEmail } from "@/lib/validations/auth";
import { AuthHeader } from "./AuthHeader";
import { AuthLink } from "./AuthLink";
import { EmailSent } from "./EmailSent";
import { FormStatus } from "./FormStatus";
import { useAuthForm } from "./useAuthForm";

export function ForgotPasswordForm() {
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: requestPasswordReset,
    initialValues: { email: "" },
    validators: { email: validateEmail },
  });

  if (state.status === "success") return <EmailSent email={values.email} message={state.message} />;

  return (
    <>
      <AuthHeader title="Lupa Kata Sandi?" subtitle="Masukkan email akunmu untuk mengatur ulang kata sandi." />

      <form {...formProps} className="space-y-5">
        <EmailInput {...field("email")} />
        <FormStatus state={state} />
        <Button type="submit" isLoading={isPending} loadingText="Mengirim link">
          Kirim Link Reset
        </Button>
      </form>

      <p className="mt-4 text-center">
        <AuthLink href="/login" className="font-bold">
          Kembali ke halaman masuk
        </AuthLink>
      </p>
    </>
  );
}
