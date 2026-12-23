import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { isAuthConfigured } from "@/lib/auth/config";
import { isRecovering } from "@/lib/auth/recovery";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Buat kata sandi baru" };

export default async function ResetPasswordPage() {
  // Mode demo tetap boleh melihat tampilannya, tetapi tidak ada yang diproses.
  if (isAuthConfigured()) {
    const session = await getSession();
    if (session.status === "unavailable") redirect("/");
    if (session.status !== "signed-in" || !(await isRecovering(session.user.id))) {
      redirect("/forgot-password?status=tautan-tidak-valid");
    }
  }

  return <ResetPasswordForm />;
}
