import { FormAlert } from "@/components/ui/FormAlert";
import { AuthHeader } from "./AuthHeader";
import { AuthLink } from "./AuthLink";

/** Tampilan setelah email verifikasi atau reset diminta. */
export function EmailSent({ email, message }: { email: string; message?: string }) {
  return (
    <>
      <AuthHeader title="Periksa emailmu" subtitle={`Kami memproses permintaan untuk ${email.trim()}.`} focusOnMount />
      <FormAlert tone="success">{message}</FormAlert>
      <p className="mt-4 text-center">
        <AuthLink href="/login" className="font-bold">
          Kembali ke halaman masuk
        </AuthLink>
      </p>
    </>
  );
}
