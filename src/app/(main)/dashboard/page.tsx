import {
  BookMarked,
  CalendarHeart,
  HandHeart,
  HeartHandshake,
  MessageCircleHeart,
  NotebookPen,
  Presentation,
  SlidersHorizontal,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { YouthPair } from "@/components/brand/AgeFigure";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { LinkRow } from "@/components/ui/LinkRow";
import { TileGrid } from "@/components/ui/TileGrid";
import { getFamilySpace } from "@/features/care/space";
import { ChallengeLink } from "@/features/challenge/ChallengeLink";
import { HabitsLink } from "@/features/habits/HabitsLink";
import { getJourney, getTodayMissions } from "@/features/missions/data";
import { InitiativeLink } from "@/features/missions/InitiativeLink";
import { JourneyCard } from "@/features/missions/JourneyCard";
import { NextBadgeCard } from "@/features/missions/NextBadgeCard";
import { TodayMissions } from "@/features/missions/TodayMissions";
import { WeekStrip } from "@/features/missions/WeekStrip";
import { AGE_CONFIG, getDashboard, getSections, getTileIds, type DashboardSection } from "@/features/personalization/config";
import { getTiles } from "@/features/personalization/tiles";
import { NextPrayerCard } from "@/features/prayer/NextPrayerCard";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { getNextPrayerProps, readPrayerSettings } from "@/features/prayer/view";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp } from "@/features/profile/options";
import { isReviewed } from "@/features/quran/review";
import { RamadanLink } from "@/features/ramadan/RamadanLink";

export const metadata: Metadata = { title: "Beranda" };

/** Satu Beranda untuk semua usia. Susunannya diatur di features/personalization/config.ts. */
export default async function DashboardPage() {
  const { profile, preferences } = await requireAccount();
  const [missions, journey] = await Promise.all([getTodayMissions(), getJourney()]);

  const config = AGE_CONFIG[profile.age_group];
  const rows = getDashboard({
    ageGroup: profile.age_group,
    content: preferences.content,
    goals: preferences.goals,
    familyContext: preferences.family_context,
  });
  const space = getFamilySpace(preferences);
  const isIslamic = preferences.content === "islamic";
  const prayer = readPrayerSettings(preferences);
  const done = missions.filter(({ status }) => status === "completed").length;
  const summary = `${done} dari ${missions.length} misi selesai`;
  const shown = getSections(rows);

  const sections: Record<DashboardSection, ReactNode> = {
    prayer: prayer ? (
      <NextPrayerCard {...getNextPrayerProps(prayer.city, prayer.method, new Date())} href="/worship" />
    ) : (
      <PrayerSetupCard />
    ),
    missions: (
      <TodayMissions
        missions={missions}
        isLarge={config.isLarge}
        showXp={config.showXp}
        isPanel={shown[0] === "missions"}
      />
    ),
    tiles: (
      <TileGrid
        label="Pintasan"
        tiles={getTiles(getTileIds(profile.age_group, preferences.content, preferences.shortcuts))}
        isLarge={config.isLarge}
        isHalf={"pair" in rows[0] && rows[0].pair.includes("tiles")}
      />
    ),
    family: space.shortcut ? (
      <LinkRow href="/family/care" Icon={HeartHandshake} label={space.title} description={space.shortcut} />
    ) : (
      <LinkRow
        href="/family/care/reminders/new?jenis=visit"
        Icon={CalendarHeart}
        label="Jadwalkan waktu bersama"
        description="Pengingat keluarga"
      />
    ),
    journey: (
      <JourneyCard
        totalXp={journey.total_xp}
        summary={summary}
        tone={shown.includes("prayer") || !isGrownUp(profile.age_group) ? "soft" : "hero"}
      />
    ),
    badge: <NextBadgeCard />,
    challenge: <ChallengeLink />,
    habits: <HabitsLink />,
    journal: <LinkRow href="/journal" Icon={NotebookPen} label="Jurnal" description="Tulisan pribadi, hanya untukmu" />,
    story: isReviewed("stories") && (
      <LinkRow href="/stories" Icon={BookMarked} label="Kisah teladan" description="Dari Al-Qur’an dan hadis" />
    ),
    companion: (
      <LinkRow
        href="/sahabat-ai"
        Icon={MessageCircleHeart}
        label={profile.age_group === "under_13" ? "Sahabat Bhakti" : "Sahabat Bhakti AI"}
        description={
          profile.age_group === "under_13" ? "Belajar adab lewat tanya jawab" : "Teman belajar adab dan komunikasi"
        }
        tone="soft"
      />
    ),
    initiative: <InitiativeLink />,
    classes: (
      <LinkRow href="/family/classes" Icon={Presentation} label="Kelas" description="Belajar mendidik dan mendampingi" />
    ),
    charity: (
      <LinkRow href="/family/charity" Icon={HandHeart} label="Sedekah" description="Untuk para penghafal Al-Qur’an" />
    ),
    week: (
      <Card aria-labelledby="tujuh-hari" className="flex h-full flex-col justify-center rounded-hero! xl:p-6!">
        <h2 id="tujuh-hari" className="mb-4 font-heading text-lg font-semibold">
          {journey.active_dates.length} hari aktif minggu ini
        </h2>
        <WeekStrip today={journey.today} activeDates={journey.active_dates} />
      </Card>
    ),
  };

  return (
    <>
      <PageHeader
        title={`${isIslamic ? "Assalamu’alaikum" : "Halo"}, ${profile.display_name}!`}
        subtitle={config.greeting}
        art={
          (profile.age_group === "under_13" || profile.age_group === "teen") && <YouthPair group={profile.age_group} />
        }
      />
      <div className="stagger grid gap-5 *:min-w-0 md:gap-6">
        {rows.map((row, index) => (
          <Fragment key={index}>
            {"pair" in row ? (
              <div className="bento-pair *:min-w-0">
                {row.pair.map((id) => (
                  <div key={id}>{sections[id]}</div>
                ))}
              </div>
            ) : "full" in row ? (
              <div>{sections[row.full]}</div>
            ) : "split" in row ? (
              <div className="bento-pair lg:items-start *:min-w-0">
                <div>{sections[row.split.main]}</div>
                <div className="bento-cards lg:grid-cols-1! lg:gap-3! lg:pt-12">
                  {row.split.side.map((id) => (
                    <Fragment key={id}>{sections[id]}</Fragment>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bento-cards">
                {row.cards.map((id) => (
                  <Fragment key={id}>{sections[id]}</Fragment>
                ))}
              </div>
            )}
            {/* Menjelang dan selama Ramadan, tepat di bawah baris pertama. */}
            {index === 0 && <RamadanLink isSeasonal />}
          </Fragment>
        ))}
      </div>
      <Link
        href="/settings#pintasan"
        className="mx-auto mt-6 flex min-h-11 w-fit items-center gap-2 rounded-md px-3 font-semibold text-link underline-offset-4 hover:underline"
      >
        <SlidersHorizontal aria-hidden size={19} />
        Atur pintasan
      </Link>
    </>
  );
}
