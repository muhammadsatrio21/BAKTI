import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ComingSoon } from "@/components/auth/ComingSoon";
import { hasCompletedOnboarding, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Onboarding" };

/**
 * SEMENTARA. Di sinilah nanti pengguna memilih peran dan profil.
 * Persetujuan orang tua/wali wajib selesai sebelum data anak dikumpulkan.
 */
export default async function OnboardingPage() {
  const user = await requireUser();
  if (hasCompletedOnboarding(user)) redirect("/dashboard");

  return (
    <ComingSoon
      title="Akunmu sudah aktif"
      description="Pemilihan profil dan persetujuan orang tua atau wali sedang disiapkan. Belum ada data lain yang perlu kamu isi."
    />
  );
}
