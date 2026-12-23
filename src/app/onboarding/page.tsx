import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { AuthLink } from "@/components/auth/AuthLink";
import { formatCode } from "@/features/family/consent";
import { getGuardianCode } from "@/features/family/data";
import { GuardianCodePanel } from "@/features/onboarding/GuardianCodePanel";
import { IdentityForm } from "@/features/onboarding/IdentityForm";
import { OnboardingLayout } from "@/features/onboarding/OnboardingLayout";
import { PrayerSettingsForm } from "@/features/prayer/PrayerSettingsForm";
import { getAccount } from "@/features/profile/account";
import { DeleteAccountForm } from "@/features/profile/DeleteAccountForm";
import { PersonalizationForm } from "@/features/profile/PersonalizationForm";

export const metadata: Metadata = { title: "Pengaturan awal" };

/** Langkah yang tampil ditentukan oleh data yang sudah tersimpan, jadi aman ditutup di tengah jalan. */
export default async function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  const { profile, preferences, isActive } = await getAccount();

  if (!profile) {
    return (
      <OnboardingLayout step={1}>
        <IdentityForm />
      </OnboardingLayout>
    );
  }

  if (!isActive) {
    const invite = await getGuardianCode();
    const expiresLabel =
      invite &&
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(invite.expires_at)) + " WIB";
    return (
      <OnboardingLayout>
        <GuardianCodePanel code={invite && formatCode(invite.code)} expiresLabel={expiresLabel} />
        <div className="mt-8 border-t border-line pt-5">
          <p className="mb-1 text-sm text-muted">Salah memilih usia? Hapus akun ini, lalu daftar lagi.</p>
          <DeleteAccountForm />
        </div>
      </OnboardingLayout>
    );
  }

  if (profile.onboarding_completed_at && profile.display_name && preferences) redirect("/dashboard");

  const { langkah } = await searchParams;
  if (!profile.display_name || !preferences || langkah === "2") {
    return (
      <OnboardingLayout step={2}>
        <AuthHeader title="Kenalan dulu, yuk" subtitle="Semua ini bisa diubah nanti di Pengaturan." />
        <PersonalizationForm
          source="onboarding"
          initial={{
            display_name: profile.display_name ?? "",
            avatar: profile.avatar,
            content: preferences?.content ?? "",
            family_context: preferences?.family_context ?? "",
          }}
        />
      </OnboardingLayout>
    );
  }

  return (
    <OnboardingLayout step={3}>
      <AuthHeader title="Atur jadwal salat" subtitle="Pilih kota agar waktunya sesuai tempatmu." />
      <PrayerSettingsForm
        source="onboarding"
        initial={{ city: preferences.city ?? "", prayer_method: preferences.prayer_method }}
      />
      <p className="mt-3 text-center">
        <AuthLink href="/onboarding?langkah=2" className="font-bold">
          Kembali ke langkah 2
        </AuthLink>
      </p>
    </OnboardingLayout>
  );
}
