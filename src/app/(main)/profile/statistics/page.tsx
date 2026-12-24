import { Award, CalendarDays, Layers, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getHabitLogs, getHabits } from "@/features/habits/data";
import { getWeekProgress } from "@/features/habits/schedule";
import { getBadges } from "@/features/missions/badges";
import { getCompletedMissions, getJourney, getMyInitiatives, getProgress } from "@/features/missions/data";
import { AGE_CONFIG } from "@/features/personalization/config";
import { requireAccount } from "@/features/profile/account";
import { countActiveDays, countActivity, getLastDays, getLastWeeks } from "@/features/statistics/activity";
import { ActivityBars } from "@/features/statistics/ActivityBars";
import { ActivityHeatmap } from "@/features/statistics/ActivityHeatmap";
import { getActivity } from "@/features/statistics/data";
import { TargetCard } from "@/features/statistics/TargetCard";
import { addDays, formatDay, formatWeekday, formatWeekdayLong, getToday, getWeek, getWeekdayIndex } from "@/lib/dates";

export const metadata: Metadata = { title: "Statistik" };

const WEEKS_IN_CHART = 8;
const WEEKS_IN_HEATMAP = 16;
const HISTORY_LENGTH = 10;

/** "2026-12-21" menjadi "21/12". */
const formatShort = (day: string) => `${Number(day.slice(8))}/${Number(day.slice(5, 7))}`;

const TABS = [
  { id: "harian", label: "Harian" },
  { id: "mingguan", label: "Mingguan" },
];

export default async function StatisticsPage({ searchParams }: PageProps<"/profile/statistics">) {
  const { user, profile, preferences } = await requireAccount();
  const { rentang } = await searchParams;
  const isFull = AGE_CONFIG[profile.age_group].hasFullStatistics;
  const isWeekly = isFull && rentang === "mingguan";
  const today = getToday(preferences.timezone);
  const week = getWeek(today);
  const from = addDays(week[0], -(WEEKS_IN_HEATMAP - 1) * 7);

  const [activity, journey, progress, habits, logs, missions, initiatives] = await Promise.all([
    getActivity(from),
    getJourney(),
    getProgress(),
    getHabits(),
    getHabitLogs(week[0], week[6]),
    isFull ? getCompletedMissions(user.id, HISTORY_LENGTH) : [],
    isFull ? getMyInitiatives(user.id, HISTORY_LENGTH) : [],
  ]);

  const stats = [
    { Icon: Layers, value: progress.missions, label: "misi selesai" },
    { Icon: CalendarDays, value: progress.challenge_days, label: "hari tantangan" },
    { Icon: Star, value: journey.total_xp, label: "XP" },
    { Icon: Award, value: getBadges(progress).filter(({ isEarned }) => isEarned).length, label: "badge" },
  ];

  const bars = isWeekly
    ? getLastWeeks(activity, today, WEEKS_IN_CHART).map((row) => ({
        ...row,
        label: formatShort(row.day),
        longLabel: `Pekan ${formatShort(row.day)}`,
      }))
    : getLastDays(activity, today, 7).map((row) => ({
        ...row,
        label: formatWeekday(row.day),
        longLabel: formatWeekdayLong(row.day),
      }));
  const chartTitle = isWeekly ? `Kegiatan ${WEEKS_IN_CHART} pekan terakhir` : "Kegiatan 7 hari terakhir";
  const heatmapDays = getLastDays(activity, today, (WEEKS_IN_HEATMAP - 1) * 7 + getWeekdayIndex(today) + 1);
  const activeHabits = habits.filter(({ is_active }) => is_active);
  const history = [...missions, ...initiatives.map(({ id, title, happened_on }) => ({ id, title, day: happened_on }))]
    .sort((a, b) => b.day.localeCompare(a.day))
    .slice(0, HISTORY_LENGTH);

  return (
    <>
      <PageHeader
        title="Statistik"
        subtitle="Catatan kegiatanmu di BHAKTI."
        back={{ href: "/profile", label: "Profil" }}
      />
      <ul className="mb-5 grid grid-cols-2 gap-3 md:mb-7 md:gap-4 xl:grid-cols-4">
        {stats.map(({ Icon, value, label }) => (
          <li
            key={label}
            className="flex items-center gap-3 rounded-card border border-line bg-surface p-3.5 shadow-card md:p-4"
          >
            <Icon aria-hidden size={26} strokeWidth={1.5} className="shrink-0 text-link max-[359px]:hidden" />
            <span className="min-w-0 wrap-anywhere">
              <span className="block font-heading text-xl leading-tight font-semibold">{value}</span>
              <span className="block text-sm leading-snug text-muted">{label}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="page-split lg:items-start">
        <div className="space-y-5">
          <Card aria-labelledby="kegiatan">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              <h2 id="kegiatan" className="font-heading text-lg leading-snug font-semibold">
                {chartTitle}
              </h2>
              {isFull && (
                <nav
                  aria-label="Rentang waktu"
                  className="flex gap-1 rounded-button border border-line bg-surface-2 p-1"
                >
                  {TABS.map(({ id, label }) => {
                    const isCurrent = (id === "mingguan") === isWeekly;
                    return (
                      <Link
                        key={id}
                        href={`/profile/statistics?rentang=${id}`}
                        scroll={false}
                        aria-current={isCurrent ? "true" : undefined}
                        className={`grid min-h-11 place-items-center rounded-input px-3.5 text-[0.9375rem] font-semibold transition-colors ${
                          isCurrent ? "bg-action text-on-action" : "text-muted hover:text-ink"
                        }`}
                      >
                        {label}
                      </Link>
                    );
                  })}
                </nav>
              )}
            </div>
            {bars.some((bar) => countActivity(bar) > 0) ? (
              <ActivityBars key={String(isWeekly)} bars={bars} title={chartTitle} />
            ) : (
              <p className="text-muted">Belum ada kegiatan pada rentang ini. Grafiknya terisi setelah kamu mulai.</p>
            )}
          </Card>

          {isFull && (
            <Card aria-labelledby="kalender">
              <h2 id="kalender" className="mb-4 font-heading text-lg font-semibold">
                Kalender kegiatan
              </h2>
              <ActivityHeatmap days={heatmapDays} />
            </Card>
          )}
          <p className="text-sm text-muted">
            Angka di sini hanya menghitung yang kamu catat di BHAKTI, bukan ukuran iman, bakti, atau kasih sayangmu.
          </p>
        </div>

        <div className="space-y-5">
          <TargetCard target={preferences.weekly_target} activeDays={countActiveDays(activity, today)} />
          <Card aria-labelledby="kebiasaan">
            <h2 id="kebiasaan" className="mb-3 font-heading text-lg font-semibold">
              Kebiasaan pekan ini
            </h2>
            {activeHabits.length === 0 ? (
              <p className="text-muted">Belum ada kebiasaan yang dicatat.</p>
            ) : (
              <ul className="space-y-4">
                {activeHabits.map((habit) => {
                  const { done, target, percent } = getWeekProgress(habit, logs, today);
                  return (
                    <li key={habit.id}>
                      <div className="mb-1.5 flex justify-between gap-4 leading-snug">
                        <span className="min-w-0 break-words">{habit.title}</span>
                        <span className="shrink-0 text-muted tabular-nums">
                          {done} dari {target} hari
                        </span>
                      </div>
                      <ProgressBar percent={percent} label={habit.title} />
                    </li>
                  );
                })}
              </ul>
            )}
            <Link
              href="/missions/habits"
              className="mt-2 -mb-2 inline-flex min-h-11 items-center rounded-md font-semibold text-link underline-offset-4 hover:underline"
            >
              Buka kebiasaan
            </Link>
          </Card>
          {isFull && history.length > 0 && (
            <Card aria-labelledby="riwayat">
              <h2 id="riwayat" className="mb-1 font-heading text-lg font-semibold">
                Riwayat kegiatan
              </h2>
              <ul className="divide-y divide-line">
                {history.map(({ id, title, day }) => (
                  <li key={id} className="py-2.5 leading-snug">
                    <span className="block font-semibold break-words">{title}</span>
                    <span className="text-sm text-muted">{formatDay(day)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
