import { Bell, BookOpen, CalendarCheck, ChevronRight, CircleDotDashed, Clock, GraduationCap, HandsFolded, HeartHandshake, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { getJourney, getTodayMissions } from "@/features/missions/data";
import { InitiativeLink } from "@/features/missions/InitiativeLink";
import { JourneyCard } from "@/features/missions/JourneyCard";
import { MissionList } from "@/features/missions/MissionList";
import { WeekStrip } from "@/features/missions/WeekStrip";
import { NextPrayerCard } from "@/features/prayer/NextPrayerCard";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { getNextPrayerProps, readPrayerSettings } from "@/features/prayer/view";
import { requireAccount } from "@/features/profile/account";
import { isReviewed } from "@/features/quran/review";

export const metadata: Metadata = { title: "Beranda" };

export default async function DashboardPage() {
  const { profile, preferences } = await requireAccount();
  const [missions, journey] = await Promise.all([getTodayMissions(), getJourney()]);

  const isIslamic = preferences.content === "islamic";
  const prayer = readPrayerSettings(preferences);
  const done = missions.filter(({ status }) => status === "completed").length;
  const summary = `${done} dari ${missions.length} misi selesai`;

  const worship = isIslamic && [
    ...(isReviewed("quran") ? [{ href: "/worship/quran", Icon: BookOpen, label: "Al-Qur’an" }] : []),
    { href: "/worship", Icon: Clock, label: "Salat" },
    { href: "/doa", Icon: HandsFolded, label: "Doa" },
    ...(isReviewed("dhikr") ? [{ href: "/worship/zikir", Icon: Sparkles, label: "Zikir" }] : []),
  ];
  const shortcuts = [
    { href: "/family/care", Icon: HeartHandshake, label: "Bhakti Care" },
    { href: "/missions/30-hari", Icon: CalendarCheck, label: "30 Hari Berbakti" },
    isIslamic
      ? { href: "/worship/tasbih", Icon: CircleDotDashed, label: "Tasbih digital" }
      : { href: "/doa", Icon: Bell, label: "Pengingat" },
    { href: "/academy", Icon: GraduationCap, label: "Bhakti Academy" },
  ];

  return (
    <>
      <PageHeader
        title={`${isIslamic ? "Assalamu’alaikum" : "Halo"}, ${profile.display_name}!`}
        subtitle="Tumbuh dalam kebaikan."
      />

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="space-y-7">
          {isIslamic ? (
            prayer ? (
              <NextPrayerCard {...getNextPrayerProps(prayer.city, prayer.method, new Date())} href="/worship" />
            ) : (
              <PrayerSetupCard />
            )
          ) : (
            <JourneyCard totalXp={journey.total_xp} summary={summary} tone="hero" />
          )}

          <section aria-labelledby="misi-hari-ini">
            <div className="mb-4 flex items-baseline justify-between gap-3">
              <SectionTitle id="misi-hari-ini">Misi hari ini</SectionTitle>
              <p className="text-[15px] text-link">
                {done} dari {missions.length} selesai
              </p>
            </div>
            <MissionList missions={missions} variant="compact" />
            <Link
              href="/missions"
              className="mx-auto mt-2 flex min-h-11 w-fit items-center gap-1 rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline"
            >
              Lihat semua misi
              <ChevronRight aria-hidden size={19} />
            </Link>
          </section>

          {worship && (
            <section aria-labelledby="ibadah-harian">
              <SectionTitle id="ibadah-harian" className="mb-4">
                Ibadah harian
              </SectionTitle>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(132px,1fr))]">
                {worship.map((shortcut) => (
                  <li key={shortcut.href}>
                    <IconTile {...shortcut} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="jelajahi">
            <SectionTitle id="jelajahi" className="mb-4">
              Jelajahi
            </SectionTitle>
            <ul className="grid grid-cols-2 gap-3">
              {shortcuts.map((shortcut) => (
                <li key={shortcut.href}>
                  <IconTile {...shortcut} />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-7">
          {isIslamic && (
            <section aria-labelledby="perjalanan">
              <SectionTitle id="perjalanan" className="mb-4">
                Perjalanan Bhakti
              </SectionTitle>
              <JourneyCard totalXp={journey.total_xp} summary={summary} />
            </section>
          )}
          <InitiativeLink />
          <Card aria-labelledby="tujuh-hari">
            <h2 id="tujuh-hari" className="mb-4 font-heading text-lg font-semibold">
              {journey.active_dates.length} hari aktif minggu ini
            </h2>
            <WeekStrip today={journey.today} activeDates={journey.active_dates} />
          </Card>
        </div>
      </div>
    </>
  );
}
