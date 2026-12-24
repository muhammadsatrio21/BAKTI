import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LegalName } from "@/components/legal/LegalName";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { Button } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { getDeviceNotifications } from "@/features/notifications/data";
import { NotificationSettings } from "@/features/notifications/NotificationSettings";
import { PrayerSettingsForm } from "@/features/prayer/PrayerSettingsForm";
import { requireAccount } from "@/features/profile/account";
import { ChangePasswordForm } from "@/features/profile/ChangePasswordForm";
import { DeleteAccountForm } from "@/features/profile/DeleteAccountForm";
import { PersonalizationForm } from "@/features/profile/PersonalizationForm";
import { logout } from "@/lib/auth/actions";
import { isLegalPublished } from "@/lib/auth/legal";

export const metadata: Metadata = { title: "Pengaturan" };

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <SectionTitle id={id} className="mb-4 scroll-mt-6">
        {title}
      </SectionTitle>
      <Card>{children}</Card>
    </section>
  );
}

export default async function SettingsPage() {
  const { user, profile, preferences } = await requireAccount();
  const notifications = await getDeviceNotifications();

  return (
    <>
      <PageHeader title="Pengaturan" back={{ href: "/profile", label: "Profil" }} />
      <div className="max-w-2xl space-y-9">
        <Section id="tampilan" title="Tampilan">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>Tema terang, gelap, atau ikuti sistem</p>
            <ThemeSwitcher />
          </div>
        </Section>
        <Section id="notifikasi" title="Notifikasi">
          <NotificationSettings {...notifications} />
        </Section>
        <Section id="jadwal-salat" title="Jadwal salat">
          <PrayerSettingsForm
            source="settings"
            initial={{ city: preferences.city ?? "", prayer_method: preferences.prayer_method }}
          />
        </Section>
        <Section id="profil" title="Profil dan konten">
          <PersonalizationForm
            source="settings"
            initial={{
              display_name: profile.display_name,
              avatar: profile.avatar,
              content: preferences.content,
              family_context: preferences.family_context,
            }}
          />
        </Section>
        <Section id="akun" title="Akun">
          <p className="text-sm text-muted">Masuk sebagai</p>
          <p className="font-semibold break-words">{user.email}</p>
          <div className="mt-4">
            <ChangePasswordForm />
          </div>
          <form action={logout} className="mt-3 mb-3">
            <Button type="submit" variant="secondary">
              Keluar
            </Button>
          </form>
          <DeleteAccountForm />
        </Section>
        {isLegalPublished && (
          <p className="flex flex-wrap gap-x-6 gap-y-3">
            <LegalName document="privacy" />
            <LegalName document="terms" />
          </p>
        )}
      </div>
    </>
  );
}
