import { CalendarCheck, Sprout } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { LinkRow } from "@/components/ui/LinkRow";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getTodayMissions } from "@/features/missions/data";
import { InitiativeLink } from "@/features/missions/InitiativeLink";
import { MissionList } from "@/features/missions/MissionList";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Misi" };

export default async function MissionsPage() {
  await requireAccount();
  const missions = await getTodayMissions();
  const done = missions.filter(({ status }) => status === "completed").length;
  const percent = missions.length ? Math.round((done / missions.length) * 100) : 0;

  return (
    <>
      <PageHeader title="Misi Bhakti" subtitle="Pilih kebaikan hari ini." />
      <div className="max-w-2xl space-y-5">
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
        <InitiativeLink />
        <LinkRow
          href="/missions/30-hari"
          Icon={CalendarCheck}
          label="30 Hari Berbakti"
          description="Satu kebaikan kecil setiap hari"
        />
        <LinkRow href="/missions/journey" Icon={Sprout} label="Perjalanan Bhakti" description="XP, badge, dan aktivitasmu" />
      </div>
    </>
  );
}
