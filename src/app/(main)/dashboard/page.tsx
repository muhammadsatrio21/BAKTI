import {
  BookMarked,
  CalendarCheck,
  CalendarHeart,
  GraduationCap,
  HeartHandshake,
  MessageCircleHeart,
  NotebookPen,
} from "lucide-react";
import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { YouthPair } from "@/components/brand/AgeFigure";
import { MosqueArch } from "@/components/brand/Illustrations";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { LinkRow } from "@/components/ui/LinkRow";
import { TileGrid } from "@/components/ui/TileGrid";
import { getFamilySpace } from "@/features/care/space";
import { ChallengeLink } from "@/features/challenge/ChallengeLink";
import { HabitsLink } from "@/features/habits/HabitsLink";
import { getJourney, getTodayMissions } from "@/features/missions/data";
import { InitiativeLink } from "@/features/missions/InitiativeLink";
import { JourneyCard } from "@/features/missions/JourneyCard";
import { TodayMissions } from "@/features/missions/TodayMissions";
import { WeekStrip } from "@/features/missions/WeekStrip";
import { AGE_CONFIG, getDashboard, type DashboardSection } from "@/features/personalization/config";
import { getTiles } from "@/features/personalization/tiles";
import { NextPrayerCard } from "@/features/prayer/NextPrayerCard";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { getNextPrayerProps, readPrayerSettings } from "@/features/prayer/view";
import { requireAccount } from "@/features/profile/account";
import { isReviewed } from "@/features/quran/review";
import { RamadanLink } from "@/features/ramadan/RamadanLink";

export const metadata: Metadata = { title: "Beranda" };

const EXPLORE = [
  { href: "/family/care", Icon: HeartHandshake, label: "Bhakti Care" },
  { href: "/missions/30-hari", Icon: CalendarCheck, label: "30 Hari Berbakti" },
  { href: "/academy", Icon: GraduationCap, label: "Bhakti Academy" },
];

/** Satu Beranda untuk semua usia. Susunannya diatur di features/personalization/config.ts. */
export default async function DashboardPage() {
  const { profile, preferences } = await requireAccount();
  const [missions, journey] = await Promise.all([getTodayMissions(), getJourney()]);

  const config = AGE_CONFIG[profile.age_group];
  const { main, side } = getDashboard({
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
  const explore = EXPLORE.filter(
    ({ href }) =>
      (href !== "/missions/30-hari" || !side.includes("challenge")) && (href !== "/family/care" || !space.shortcut),
  );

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
        isPanel={main[0] === "missions"}
      />
    ),
    tiles: <TileGrid label="Pintasan" tiles={getTiles(config.tiles[preferences.content])} isLarge={config.isLarge} />,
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
    journey: main.includes("journey") ? (
      <JourneyCard totalXp={journey.total_xp} summary={summary} tone="hero" />
    ) : (
      <section aria-labelledby="perjalanan">
        <SectionTitle id="perjalanan" className="mb-4">
          Perjalanan Bhakti
        </SectionTitle>
        <JourneyCard totalXp={journey.total_xp} summary={summary} />
      </section>
    ),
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
      />
    ),
    initiative: <InitiativeLink />,
    week: (
      <Card aria-labelledby="tujuh-hari">
        <h2 id="tujuh-hari" className="mb-4 font-heading text-lg font-semibold">
          {journey.active_dates.length} hari aktif minggu ini
        </h2>
        <WeekStrip today={journey.today} activeDates={journey.active_dates} />
      </Card>
    ),
    explore: (
      <section aria-labelledby="jelajahi">
        <SectionTitle id="jelajahi" className="mb-4">
          Jelajahi
        </SectionTitle>
        <ul className="grid gap-3">
          {explore.map((shortcut) => (
            <li key={shortcut.href}>
              <IconTile {...shortcut} />
            </li>
          ))}
        </ul>
      </section>
    ),
  };

  const render = (ids: DashboardSection[]) => ids.map((id) => <Fragment key={id}>{sections[id]}</Fragment>);

  return (
    <>
      <PageHeader
        title={`${isIslamic ? "Assalamu’alaikum" : "Halo"}, ${profile.display_name}!`}
        subtitle={config.greeting}
        art={
          profile.age_group === "under_13" || profile.age_group === "teen" ? (
            <YouthPair group={profile.age_group} />
          ) : (
            <MosqueArch />
          )
        }
      />
      <div className="page-split lg:items-start">
        <div className="stagger grid min-w-0 gap-7 *:min-w-0">
          <RamadanLink isSeasonal />
          {render(main)}
        </div>
        <div className="stagger grid min-w-0 gap-5 *:min-w-0">{render(side)}</div>
      </div>
    </>
  );
}
