import { Award, CalendarDays, Layers, Lock } from "lucide-react";
import type { Metadata } from "next";
import { HeroPill } from "@/components/brand/HeroScene";
import { MosqueScene, SproutScene } from "@/components/brand/Illustrations";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getBadges } from "@/features/missions/badges";
import { getLevel } from "@/features/missions/config";
import { getJourney, getProgress, getTodayMissions } from "@/features/missions/data";
import { MissionList } from "@/features/missions/MissionList";
import { requireAccount } from "@/features/profile/account";
import { formatWeekday, getWeek } from "@/lib/dates";

export const metadata: Metadata = { title: "Perjalanan Bhakti" };

export default async function JourneyPage() {
  const { preferences } = await requireAccount();
  const [missions, journey, progress] = await Promise.all([getTodayMissions(), getJourney(), getProgress()]);
  const level = getLevel(journey.total_xp);
  const badges = getBadges(progress);
  const stats = [
    { Icon: CalendarDays, value: progress.active_days, label: "hari" },
    { Icon: Layers, value: progress.missions, label: "misi" },
    { Icon: Award, value: badges.filter(({ isEarned }) => isEarned).length, label: "badge" },
  ];

  return (
    <>
      <PageHeader title="Perjalanan Bhakti" back={{ href: "/missions", label: "Misi" }} />
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="space-y-8">
          <div className="space-y-4">
            <section className="relative isolate min-h-56 overflow-hidden rounded-hero bg-linear-to-b from-scene-from to-scene-to p-5 text-on-hero shadow-card sm:p-7">
              {preferences.content === "islamic" && (
                <MosqueScene className="absolute right-0 bottom-0 -z-10 h-[88%] w-1/2" />
              )}
              <SproutScene
                level={level.number}
                className={`absolute bottom-0 -z-10 overflow-visible h-[62%] w-[46%] ${preferences.content === "islamic" ? "right-[22%]" : "right-0"}`}
              />
              <h2 className="max-w-[62%] font-heading text-2xl leading-tight font-semibold sm:text-3xl">Tumbuh dalam kebaikan</h2>
              <p className="mt-4 text-xl">
                <HeroPill>{journey.total_xp} XP</HeroPill>
              </p>
            </section>
            <ul className="grid grid-cols-3 gap-3">
              {stats.map(({ Icon, value, label }) => (
                <li
                  key={label}
                  className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface p-2 text-center font-semibold shadow-card"
                >
                  <Icon aria-hidden size={32} strokeWidth={1.5} className="text-link" />
                  {value} {label}
                </li>
              ))}
            </ul>
            <Card>
              <p className="font-semibold">
                Level {level.number}: {level.name}
              </p>
              <ProgressBar percent={level.percent} label={`Kemajuan level ${level.name}`} className="my-2.5" />
              <p className="text-[0.9375rem] text-muted">
                {level.next
                  ? `${level.next.minXp - journey.total_xp} XP lagi menuju ${level.next.name}`
                  : "Kamu sudah di level tertinggi"}
              </p>
            </Card>
          </div>

          <section aria-labelledby="aktivitas">
            <SectionTitle id="aktivitas" className="mb-4">
              Aktivitas minggu ini
            </SectionTitle>
            <WeekDots today={journey.today} activeDates={journey.active_dates} />
          </section>
        </div>

        <div className="space-y-8">
          <section aria-labelledby="misi-hari-ini">
            <SectionTitle id="misi-hari-ini" className="mb-4">
              Misi hari ini
            </SectionTitle>
            <MissionList missions={missions} variant="compact" />
          </section>

          <section aria-labelledby="badge">
            <SectionTitle id="badge" className="mb-4">
              Badge
            </SectionTitle>
            <ul className="divide-y divide-line rounded-card border border-line bg-surface px-4 shadow-card">
              {badges.map(({ name, description, current, target, isEarned }) => (
                <li key={name} className="flex items-center gap-4 py-3.5">
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-full ${
                      isEarned ? "bg-gold text-on-gold" : "bg-surface-2 text-muted"
                    }`}
                  >
                    {isEarned ? <Award aria-hidden size={24} strokeWidth={1.7} /> : <Lock aria-hidden size={19} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{name}</span>
                    <span className="block text-[0.9375rem] text-muted">{description}</span>
                  </span>
                  <span className="shrink-0 text-[0.9375rem] text-muted tabular-nums">
                    {isEarned ? "Diraih" : `${current}/${target}`}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">
              XP dan badge hanya menandai kegiatanmu di BHAKTI, bukan ukuran bakti atau kasih sayangmu.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}

function WeekDots({ today, activeDates }: { today: string; activeDates: string[] }) {
  return (
    <ul className="grid grid-cols-7 rounded-card border border-line bg-surface px-2 py-5 text-center text-[0.9375rem] shadow-card">
      {getWeek(today).map((day) => {
        const isActive = activeDates.includes(day);
        const isAhead = day > today;
        return (
          <li key={day} className={`flex flex-col items-center gap-3 ${day === today ? "font-bold" : ""}`}>
            {formatWeekday(day)}
            <span
              aria-hidden
              className={`size-5 rounded-full ${
                isActive ? "bg-action" : isAhead ? "border-2 border-line" : "bg-sage/50"
              }`}
            />
            <span className="sr-only">{isActive ? "ada kegiatan" : isAhead ? "belum tiba" : "tidak ada catatan"}</span>
          </li>
        );
      })}
    </ul>
  );
}
