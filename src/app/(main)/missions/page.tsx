import { CalendarCheck, NotebookPen } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { LinkRow } from "@/components/ui/LinkRow";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { HabitsLink } from "@/features/habits/HabitsLink";
import { getJourney, getTodayMissions } from "@/features/missions/data";
import { InitiativeLink } from "@/features/missions/InitiativeLink";
import { JourneyCard } from "@/features/missions/JourneyCard";
import { MissionList } from "@/features/missions/MissionList";
import { WeekStrip } from "@/features/missions/WeekStrip";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Misi" };

export default async function MissionsPage() {
  await requireAccount();
  const [missions, journey] = await Promise.all([getTodayMissions(), getJourney()]);
  const done = missions.filter(({ status }) => status === "completed").length;
  const percent = missions.length ? Math.round((done / missions.length) * 100) : 0;

  return (
    <>
      <PageHeader title="Misi Bhakti" subtitle="Pilih kebaikan hari ini." />
      <div className="page-split lg:items-start">
        <div className="space-y-4 md:space-y-5">
          <Card>
            <p className="font-semibold">
              {done} dari {missions.length} selesai
            </p>
            <div className="mt-2.5 flex items-center gap-4">
              <ProgressBar percent={percent} label="Misi selesai hari ini" className="flex-1" />
              <span className="tabular-nums">{percent}%</span>
            </div>
          </Card>
          <MissionList missions={missions} variant="detailed" />
        </div>

        <div className="space-y-5">
          <section aria-labelledby="perjalanan">
            <SectionTitle id="perjalanan" className="mb-4">
              Perjalanan Bhakti
            </SectionTitle>
            <JourneyCard totalXp={journey.total_xp} summary={`${done} dari ${missions.length} misi selesai`} />
          </section>
          <InitiativeLink />
          <LinkRow
            href="/missions/30-hari"
            Icon={CalendarCheck}
            label="30 Hari Berbakti"
            description="Satu kebaikan kecil setiap hari"
          />
          <HabitsLink />
          <LinkRow href="/journal" Icon={NotebookPen} label="Jurnal" description="Tulisan pribadi, hanya untukmu" />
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
