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
import { AccessibilitySettings } from "@/features/personalization/AccessibilitySettings";
import { getAccessibility, getTileIds, isTileFor, type TileId } from "@/features/personalization/config";
import { ShortcutsEditor } from "@/features/personalization/ShortcutsEditor";
import { isAvailable, TILES } from "@/features/personalization/tiles";
import { requireAccount } from "@/features/profile/account";
import { AgeGroupSettings } from "@/features/profile/AgeGroupSettings";
import { ChangePasswordForm } from "@/features/profile/ChangePasswordForm";
import { DeleteAccountForm } from "@/features/profile/DeleteAccountForm";
import { getAgeLabel, isGrownUp } from "@/features/profile/options";
import { PersonalizationForm } from "@/features/profile/PersonalizationForm";
import { PreferencesForm } from "@/features/profile/PreferencesForm";
import { logout } from "@/lib/auth/actions";
import { isLegalPublished } from "@/lib/auth/legal";

export const metadata: Metadata = { title: "Pengaturan" };

type SectionProps = { id: string; title: string; className?: string; children: ReactNode };

function Section({ id, title, className, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className={className}>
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
  const available = (Object.keys(TILES) as TileId[]).filter(
    (id) => isAvailable(id) && isTileFor(id, preferences.content, profile.age_group),
  );
  const shortcuts = getTileIds(profile.age_group, preferences.content, preferences.shortcuts).filter(isAvailable);

  return (
    <>
      <PageHeader title="Pengaturan" back={{ href: "/profile", label: "Profil" }} />
      {/* Di desktop: tampilan, notifikasi, jadwal, dan akun di kiri, formulir profil dan pintasan di kanan. */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-6 xl:gap-x-8">
        <div className="space-y-8">
          <Section id="tampilan" title="Tampilan">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>Tema terang, gelap, atau ikuti sistem</p>
              <ThemeSwitcher />
            </div>
          </Section>
          <Section id="aksesibilitas" title="Aksesibilitas">
            <AccessibilitySettings initial={getAccessibility(profile.age_group, preferences)} />
          </Section>
          <Section id="usia" title="Kelompok usia">
            {isGrownUp(profile.age_group) ? (
              <AgeGroupSettings current={profile.age_group} />
            ) : (
              <>
                <p className="font-semibold">{getAgeLabel(profile.age_group)}</p>
                <p className="mt-1 text-muted">Minta walimu membuka halaman Keluarga di akunnya untuk menggantinya.</p>
              </>
            )}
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
        </div>
        <div className="space-y-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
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
          <Section id="peran" title="Peran dan tujuan">
            <PreferencesForm
              // Pilihan peran bergantung pada usia, jadi formulirnya dibuat ulang saat usia berganti.
              key={`${profile.age_group}-${preferences.content}`}
              source="settings"
              ageGroup={profile.age_group}
              content={preferences.content}
              initial={{ mode: profile.mode, goals: preferences.goals ?? [] }}
            />
          </Section>
          <Section id="pintasan" title="Pintasan Beranda">
            <ShortcutsEditor
              // Daftarnya dibuat ulang setelah disimpan, atau saat usia dan konten berganti.
              key={`${shortcuts}-${available.length}`}
              initial={shortcuts}
              available={available}
              isCustom={preferences.shortcuts !== null}
            />
          </Section>
        </div>
        <Section id="akun" title="Akun" className="lg:col-start-1 lg:row-start-2">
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
          <p className="flex flex-wrap gap-x-6 gap-y-3 lg:col-span-2">
            <LegalName document="privacy" />
            <LegalName document="terms" />
          </p>
        )}
      </div>
    </>
  );
}
