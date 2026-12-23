"use client";

import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { EmailInput } from "@/components/ui/EmailInput";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { PasswordStrength } from "@/components/ui/PasswordStrength";
import { TextInput } from "@/components/ui/TextInput";
import { register } from "@/lib/auth/actions";
import { LEGAL_LINKS } from "@/lib/auth/legal";
import { validateEmail, validateName, validateNewPassword } from "@/lib/validations/auth";
import { AuthHeader } from "./AuthHeader";
import { AuthFooter } from "./AuthLink";
import { EmailSent } from "./EmailSent";
import { FormStatus } from "./FormStatus";
import { useAuthForm } from "./useAuthForm";

function LegalName({ href, children }: { href: string | null; children: string }) {
  if (!href) return <strong className="text-link">{children}</strong>;
  return (
    // Tab baru agar isian formulir tidak hilang.
    <a href={href} target="_blank" rel="noopener" className="font-bold text-link underline underline-offset-2">
      {children}
    </a>
  );
}

export function RegisterForm() {
  const { values, state, isPending, formProps, field, checkbox } = useAuthForm({
    action: register,
    initialValues: { name: "", email: "", password: "", consent: "" },
    validators: {
      name: validateName,
      email: validateEmail,
      password: validateNewPassword,
      consent: (value) => (value ? undefined : "Centang persetujuan untuk melanjutkan."),
    },
  });

  if (state.status === "success") return <EmailSent email={values.email} message={state.message} />;

  return (
    <>
      <AuthHeader title="Daftar" subtitle="Mulai perjalanan kebaikanmu." />

      <form {...formProps}>
        <div className="space-y-4">
          <TextInput
            {...field("name")}
            label="Nama lengkap"
            placeholder="Nama lengkap"
            autoComplete="name"
            autoCapitalize="words"
            icon={UserRound}
          />
          <EmailInput {...field("email")} />
          <div>
            <PasswordInput
              {...field("password")}
              placeholder="Buat kata sandi"
              autoComplete="new-password"
              describedBy="password-strength"
            />
            <PasswordStrength id="password-strength" value={values.password} />
          </div>
        </div>

        <div className="mt-6 mb-5">
          <Checkbox {...checkbox("consent")}>
            Saya menyetujui <LegalName href={LEGAL_LINKS.terms}>Syarat &amp; Ketentuan</LegalName> dan{" "}
            <LegalName href={LEGAL_LINKS.privacy}>Kebijakan Privasi</LegalName>.
          </Checkbox>
          <p className="mt-3 text-sm text-muted">Untuk pengguna anak, daftarlah bersama orang tua atau wali.</p>
        </div>

        <div className="space-y-4">
          <FormStatus state={state} />
          <Button type="submit" isLoading={isPending} loadingText="Membuat akun">
            Buat akun
          </Button>
        </div>
      </form>

      <AuthFooter text="Sudah punya akun?" linkText="Masuk" href="/login" />
    </>
  );
}
