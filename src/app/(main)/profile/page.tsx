import { ChartColumn, ChevronRight, NotebookPen, Settings } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { LinkRow } from "@/components/ui/LinkRow";
import { getCompletedMissions, getJourney } from "@/features/missions/data";
import { JourneyCard } from "@/features/missions/JourneyCard";
import { WeekStrip } from "@/features/missions/WeekStrip";
import { requireAccount } from "@/features/profile/account";
import { AvatarBadge } from "@/features/profile/AvatarBadge";
import { AGE_GROUPS, MODES } from "@/features/profile/options";
import { formatDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage() {
  const { user, profile } = await requireAccount();
  const [journey, history] = await Promise.all([getJourney(), getCompletedMissions(user.id)]);

  return (
    <>
      <PageHeader title="Profil" />
      <div className="grid gap-7 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          <Card className="flex items-center gap-5">
            <AvatarBadge avatar={profile.avatar} size="lg" />
            <div className="min-w-0">
              <h2 className="font-heading text-[1.375rem] leading-tight font-semibold break-words">
                {profile.display_name}
              </h2>
              <p className="mt-0.5 text-muted">
                {AGE_GROUPS[profile.age_group].label}
                {profile.mode !== "individual" && `, ${MODES[profile.mode].label.toLowerCase()}`}
              </p>
            </div>
          </Card>
          <JourneyCard totalXp={journey.total_xp} />
          <LinkRow
            href="/profile/statistics"
            Icon={ChartColumn}
            label="Statistik"
            description="Kegiatan dan target pribadimu"
          />
          <LinkRow href="/journal" Icon={NotebookPen} label="Jurnal" description="Tulisan pribadi, hanya untukmu" />
          <Link
            href="/settings"
            className="card-link flex min-h-16 items-center gap-4 rounded-card border border-line bg-surface px-4 font-semibold shadow-card"
          >
            <Settings aria-hidden size={24} strokeWidth={1.6} className="text-link" />
            <span className="flex-1">Pengaturan</span>
            <ChevronRight aria-hidden size={21} className="nudge text-link" />
          </Link>
        </div>

        <div className="space-y-7">
          <Card aria-labelledby="tujuh-hari">
            <h2 id="tujuh-hari" className="mb-4 font-heading text-lg font-semibold">
              {journey.active_dates.length} hari aktif minggu ini
            </h2>
            <WeekStrip today={journey.today} activeDates={journey.active_dates} />
          </Card>
          <section aria-labelledby="riwayat">
            <SectionTitle id="riwayat" className="mb-3">
              Misi yang sudah selesai
            </SectionTitle>
            {history.length === 0 ? (
              <p className="text-muted">Belum ada. Misi yang kamu selesaikan akan muncul di sini.</p>
            ) : (
              <ul className="divide-y divide-line">
                {history.map(({ id, title, day }) => (
                  <li key={id} className="flex flex-wrap justify-between gap-x-4 py-3">
                    <span className="font-semibold">{title}</span>
                    <span className="text-[0.9375rem] text-muted">{formatDay(day)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
