import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { getJourney, getTodayMissions } from "@/features/missions/data";
import { InitiativeLink } from "@/features/missions/InitiativeLink";
import { JourneyCard } from "@/features/missions/JourneyCard";
import { MissionList } from "@/features/missions/MissionList";
import { WeekStrip } from "@/features/missions/WeekStrip";
import { NextPrayerCard } from "@/features/prayer/NextPrayerCard";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { getNextPrayerProps, readPrayerSettings } from "@/features/prayer/view";
import { requireAccount } from "@/features/profile/account";
import { AvatarBadge } from "@/features/profile/AvatarBadge";

export const metadata: Metadata = { title: "Beranda" };

export default async function DashboardPage() {
  const { profile, preferences } = await requireAccount();
  const [missions, journey] = await Promise.all([getTodayMissions(), getJourney()]);

  const isIslamic = preferences.content === "islamic";
  const prayer = readPrayerSettings(preferences);
  const done = missions.filter(({ status }) => status === "completed").length;
  const summary = `${done} dari ${missions.length} misi selesai`;

  return (
    <>
      <PageHeader
        title={`${isIslamic ? "Assalamu’alaikum" : "Halo"}, ${profile.display_name}!`}
        subtitle="Tumbuh dalam kebaikan."
        action={
          <Link href="/profile" aria-label="Buka profil" className="rounded-full">
            <AvatarBadge avatar={profile.avatar} />
          </Link>
        }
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
