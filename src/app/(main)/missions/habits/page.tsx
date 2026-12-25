import { CirclePlus } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { MonthPicker, WeekPicker } from "@/components/ui/Calendar";
import { SectionTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/LinkButton";
import { LinkRow } from "@/components/ui/LinkRow";
import { describeDays, getSuggestions, MAX_DAYS_BACK } from "@/features/habits/config";
import { getHabitLogs, getHabits } from "@/features/habits/data";
import { HabitChecklist } from "@/features/habits/HabitChecklist";
import { HabitSuggestions } from "@/features/habits/HabitSuggestions";
import { HABIT_ICONS } from "@/features/habits/icons";
import { getHabitsOn } from "@/features/habits/schedule";
import { requireAccount } from "@/features/profile/account";
import { addDays, formatWeekdayLong, getMonth, getToday, getWeek, isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Kebiasaan baik" };

export default async function HabitsPage({ searchParams }: PageProps<"/missions/habits">) {
  const { preferences } = await requireAccount();
  const { tanggal, bulan } = await searchParams;
  const today = getToday(preferences.timezone);
  const selected = isDay(tanggal) && tanggal <= today ? tanggal : today;
  const month = isDay(bulan) && bulan <= today ? bulan : selected;

  const week = getWeek(selected);
  const days = getMonth(month);
  const [habits, weekLogs, monthLogs] = await Promise.all([
    getHabits(),
    getHabitLogs(week[0], week[6]),
    getHabitLogs(days[0], days[days.length - 1]),
  ]);

  const logs = [...weekLogs, ...monthLogs];
  const doneOn = (day: string) => new Set(logs.filter((log) => log.day === day).map(({ habit_id }) => habit_id));
  const doneIds = doneOn(selected);
  // Kebiasaan yang sudah ditandai tetap tampil walau jadwalnya kemudian berubah.
  const scheduled = getHabitsOn(habits, selected);
  const listed = habits.filter((habit) => scheduled.includes(habit) || doneIds.has(habit.id));
  const done = listed.filter(({ id }) => doneIds.has(id)).length;
  const paused = habits.filter(({ is_active }) => !is_active);
  const suggestions = getSuggestions(
    preferences.content,
    preferences.family_context,
    habits.map(({ title }) => title),
  ).slice(0, 5);

  const calendar = {
    selected,
    today,
    max: today,
    describe: (day: string) => `${doneOn(day).size} kebiasaan dilakukan`,
  };

  return (
    <>
      <PageHeader
        title="Kebiasaan baik"
        subtitle="Sedikit demi sedikit, sesuai kemampuanmu."
        back={{ href: "/missions", label: "Misi" }}
      />
      <div className="page-split lg:items-start">
        <div className="space-y-5">
          <WeekPicker {...calendar} hrefFor={(day) => `/missions/habits?tanggal=${day}`} />
          <section aria-labelledby="daftar" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <SectionTitle id="daftar">{selected === today ? "Hari ini" : formatWeekdayLong(selected)}</SectionTitle>
              {listed.length > 0 && (
                <p className="text-[0.9375rem] text-link">
                  {done} dari {listed.length} dilakukan
                </p>
              )}
            </div>
            {listed.length > 0 ? (
              <HabitChecklist
                habits={listed}
                doneIds={[...doneIds]}
                day={selected}
                canEdit={selected >= addDays(today, -MAX_DAYS_BACK)}
              />
            ) : (
              <EmptyState
                scene="sprout"
                title={habits.length > 0 ? "Tidak ada jadwal pada hari ini" : "Belum ada kebiasaan"}
                description={habits.length > 0 ? undefined : "Pilih satu saran di bawah, atau buat sendiri."}
              />
            )}
            {selected < addDays(today, -MAX_DAYS_BACK) && listed.length > 0 && (
              <p className="text-sm text-muted">Catatan yang lebih dari {MAX_DAYS_BACK} hari hanya bisa dilihat.</p>
            )}
          </section>
          <LinkButton href="/missions/habits/new" className="w-full">
            <CirclePlus aria-hidden size={23} strokeWidth={1.8} />
            Buat kebiasaan
          </LinkButton>
          {suggestions.length > 0 && (
            <section aria-labelledby="saran">
              <SectionTitle id="saran" className="mb-4">
                Saran kebiasaan
              </SectionTitle>
              <HabitSuggestions items={suggestions} />
            </section>
          )}
        </div>

        <div className="space-y-5">
          <MonthPicker
            {...calendar}
            month={month}
            isMarked={(day) => doneOn(day).size > 0}
            hrefFor={(day) => `/missions/habits?tanggal=${day}`}
            hrefForMonth={(shown) => `/missions/habits?tanggal=${selected}&bulan=${shown}`}
          />
          {paused.length > 0 && (
            <section aria-labelledby="istirahat">
              <SectionTitle id="istirahat" className="mb-4">
                Sedang diistirahatkan
              </SectionTitle>
              <ul className="space-y-3">
                {paused.map(({ id, kind, title, days: scheduledDays }) => (
                  <li key={id}>
                    <LinkRow
                      href={`/missions/habits/${id}`}
                      Icon={HABIT_ICONS[kind]}
                      label={title}
                      description={describeDays(scheduledDays)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="text-sm text-muted">
            Kebiasaanmu bersifat pribadi. Wali dan pengguna lain tidak bisa melihatnya. Tidak ada XP di sini, karena
            ibadah bukan untuk dinilai dengan angka.
          </p>
        </div>
      </div>
    </>
  );
}
