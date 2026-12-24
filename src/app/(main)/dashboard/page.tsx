import {
  Bell,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  CircleDotDashed,
  GraduationCap,
  HandsFolded,
  HeartHandshake,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { TileGrid } from "@/components/ui/TileGrid";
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

const EXPLORE = [
  { href: "/family/care", Icon: HeartHandshake, label: "Bhakti Care" },
  { href: "/missions/30-hari", Icon: CalendarCheck, label: "30 Hari Berbakti" },
  { href: "/academy", Icon: GraduationCap, label: "Bhakti Academy" },
];

export default async function DashboardPage() {
  const { profile, preferences } = await requireAccount();
  const [missions, journey] = await Promise.all([getTodayMissions(), getJourney()]);

  const isIslamic = preferences.content === "islamic";
  const prayer = readPrayerSettings(preferences);
  const done = missions.filter(({ status }) => status === "completed").length;
  const summary = `${done} dari ${missions.length} misi selesai`;

  const tiles = isIslamic
    ? [
        ...(isReviewed("quran") ? [{ href: "/worship/quran", Icon: BookOpen, label: "Al-Qur’an" }] : []),
        { href: "/doa", Icon: HandsFolded, label: "Doa" },
        ...(isReviewed("dhikr") ? [{ href: "/worship/zikir", Icon: Sparkles, label: "Zikir" }] : []),
        { href: "/worship/tasbih", Icon: CircleDotDashed, label: "Tasbih" },
      ]
    : [...EXPLORE, { href: "/doa", Icon: Bell, label: "Pengingat" }];

  const week = (
    <Card aria-labelledby="tujuh-hari">
      <h2 id="tujuh-hari" className="mb-4 font-heading text-lg font-semibold">
        {journey.active_dates.length} hari aktif minggu ini
      </h2>
      <WeekStrip today={journey.today} activeDates={journey.active_dates} />
    </Card>
  );

  return (
    <>
      <PageHeader
        title={`${isIslamic ? "Assalamu’alaikum" : "Halo"}, ${profile.display_name}!`}
        subtitle="Tumbuh dalam kebaikan."
      />

      {/* Urutan di HP mengikuti urutan kode. Di tablet perjalanan naik ke atas, di desktop posisinya diatur per baris. */}
      <div className="page-split">
        <div className="grid md:order-1 lg:col-start-1 lg:row-start-1">
          {isIslamic ? (
            prayer ? (
              <NextPrayerCard {...getNextPrayerProps(prayer.city, prayer.method, new Date())} href="/worship" />
            ) : (
              <PrayerSetupCard />
            )
          ) : (
            <JourneyCard totalXp={journey.total_xp} summary={summary} tone="hero" />
          )}
        </div>

        <div className="md:order-3 lg:col-span-2 lg:row-start-2">
          <TileGrid label={isIslamic ? "Ibadah harian" : "Jelajahi"} tiles={tiles} />
        </div>

        <section aria-labelledby="misi-hari-ini" className="md:order-4 lg:col-start-1 lg:row-start-3">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <SectionTitle id="misi-hari-ini">Misi hari ini</SectionTitle>
            <p className="text-[15px] text-link">
              {done} dari {missions.length} selesai
            </p>
          </div>
          <MissionList missions={missions} variant="compact" />
          <Link
            href="/missions"
            className="group mx-auto mt-2 flex min-h-11 w-fit items-center gap-1 rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline"
          >
            Lihat semua misi
            <ChevronRight aria-hidden size={19} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </section>

        <div className="flex flex-col md:order-2 lg:col-start-2 lg:row-start-1">
          {isIslamic ? (
            <section aria-labelledby="perjalanan" className="flex flex-1 flex-col">
              <SectionTitle id="perjalanan" className="mb-4">
                Perjalanan Bhakti
              </SectionTitle>
              <JourneyCard totalXp={journey.total_xp} summary={summary} className="flex-1" />
            </section>
          ) : (
            week
          )}
        </div>

        <div className="space-y-5 md:order-5 lg:col-start-2 lg:row-start-3">
          <InitiativeLink />
          {isIslamic && week}
        </div>

        {isIslamic && (
          <section aria-labelledby="jelajahi" className="md:order-6 lg:col-span-2 lg:row-start-4">
            <SectionTitle id="jelajahi" className="mb-4">
              Jelajahi
            </SectionTitle>
            <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
              {EXPLORE.map((shortcut) => (
                <li key={shortcut.href}>
                  <IconTile {...shortcut} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
