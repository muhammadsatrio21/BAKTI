import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { AuthLink } from "@/components/auth/AuthLink";
import { formatCode } from "@/features/family/consent";
import { getGuardianCode } from "@/features/family/data";
import { AgeGroupForm } from "@/features/onboarding/AgeGroupForm";
import { GuardianCodePanel } from "@/features/onboarding/GuardianCodePanel";
import { OnboardingLayout } from "@/features/onboarding/OnboardingLayout";
import { PrayerSettingsForm } from "@/features/prayer/PrayerSettingsForm";
import { getAccount } from "@/features/profile/account";
import { DeleteAccountForm } from "@/features/profile/DeleteAccountForm";
import { PersonalizationForm } from "@/features/profile/PersonalizationForm";
import { PreferencesForm } from "@/features/profile/PreferencesForm";

export const metadata: Metadata = { title: "Pengaturan awal" };

/** Langkah yang tampil ditentukan oleh data yang sudah tersimpan, jadi aman ditutup di tengah jalan. */
export default async function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  const { profile, preferences, isActive } = await getAccount();

  if (!profile) {
    return (
      <OnboardingLayout step={1} isWide>
        <AgeGroupForm />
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
          <p className="mb-1 text-sm text-muted">
            Salah memilih usia saat mendaftar? Hapus akun ini, lalu daftar lagi.
          </p>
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

  // Konten universal tidak memerlukan jadwal salat, jadi langkahnya hanya tiga.
  const totalSteps = preferences.content === "universal" ? 3 : 4;
  if (preferences.goals === null || totalSteps === 3 || langkah === "3") {
    return (
      <OnboardingLayout step={3} totalSteps={totalSteps}>
        <AuthHeader
          title="Ceritakan sedikit tentangmu"
          subtitle="Semuanya opsional dan bisa diubah nanti di Pengaturan."
        />
        <PreferencesForm
          source="onboarding"
          ageGroup={profile.age_group}
          content={preferences.content}
          initial={{ mode: profile.mode, goals: preferences.goals ?? [] }}
        />
        <p className="mt-3 text-center">
          <AuthLink href="/onboarding?langkah=2" className="font-bold">
            Kembali ke langkah 2
          </AuthLink>
        </p>
      </OnboardingLayout>
    );
  }

  return (
    <OnboardingLayout step={4}>
      <AuthHeader title="Atur jadwal salat" subtitle="Pilih kota agar waktunya sesuai tempatmu." />
      <PrayerSettingsForm
        source="onboarding"
        initial={{ city: preferences.city ?? "", prayer_method: preferences.prayer_method }}
      />
      <p className="mt-3 text-center">
        <AuthLink href="/onboarding?langkah=3" className="font-bold">
          Kembali ke langkah 3
        </AuthLink>
      </p>
    </OnboardingLayout>
  );
}
