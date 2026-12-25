import { CalendarDays, CirclePlus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { GirihHills } from "@/components/brand/GirihHills";
import { PageHeader } from "@/components/layout/PageHeader";
import { MonthPicker, WeekPicker } from "@/components/ui/Calendar";
import { SectionTitle } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/LinkButton";
import { LinkRow } from "@/components/ui/LinkRow";
import { formatTime, getAgenda } from "@/features/care/agenda";
import { GROUPS, KINDS, REPEATS } from "@/features/care/config";
import { getLoggedIds, getReminders, getSnoozes } from "@/features/care/data";
import { ReminderCard } from "@/features/care/ReminderCard";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { formatDay, formatWeekdayLong, getToday, isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Agenda" };

export default async function AgendaPage({ searchParams }: PageProps<"/family/care/agenda">) {
  const { preferences } = await requireAccount();
  const { jenis, tanggal, bulan } = await searchParams;

  const group = typeof jenis === "string" && isOption(GROUPS, jenis) ? jenis : "semua";
  const { title, kinds, footnote } = GROUPS[group];
  const today = getToday(preferences.timezone);
  const selected = isDay(tanggal) ? tanggal : today;
  const month = isDay(bulan) ? bulan : undefined;

  const [all, logged, snoozes] = await Promise.all([getReminders(), getLoggedIds(selected), getSnoozes(selected)]);
  const reminders = all.filter(({ kind }) => kinds.includes(kind));
  const agenda = getAgenda(reminders, selected, snoozes);

  const hrefFor = (day: string, shownMonth?: string) =>
    `/family/care/agenda?jenis=${group}&tanggal=${day}${shownMonth ? `&bulan=${shownMonth}` : ""}`;
  const countOn = (day: string) => getAgenda(reminders, day).length;
  const calendar = { selected, today, describe: (day: string) => `${countOn(day)} agenda` };
  const heading = selected === today ? "Agenda hari ini" : formatWeekdayLong(selected);

  return (
    <>
      <PageHeader title={title} back={{ href: "/family/care", label: "Bhakti Care" }} />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start lg:gap-6 xl:gap-8">
        <div className="space-y-5">
          <div className="relative isolate flex min-h-28 items-center overflow-hidden rounded-hero ring-1 ring-hero-border bg-linear-to-b from-scene-from to-scene-to px-6 py-5 text-on-hero shadow-card">
            <GirihHills className="absolute inset-0 -z-10 size-full" />
            <h2 className="max-w-[70%] font-heading text-2xl leading-tight font-semibold">{heading}</h2>
          </div>

          <WeekPicker {...calendar} hrefFor={(day) => hrefFor(day, month)} />

          {agenda.length === 0 ? (
            <p className="py-3 text-muted">Belum ada agenda pada tanggal ini.</p>
          ) : (
            <ul className="space-y-3">
              {agenda.map((reminder) => (
                <ReminderCard
                  key={`${reminder.id}:${selected}`}
                  reminder={reminder}
                  day={selected}
                  isLogged={logged.has(reminder.id)}
                  canLog={selected <= today}
                  canSnooze={selected === today}
                />
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-5">
          {month ? (
            <MonthPicker
              month={month}
              {...calendar}
              isMarked={(day) => countOn(day) > 0}
              hrefFor={(day) => hrefFor(day, day)}
              hrefForMonth={(shown) => hrefFor(selected, shown)}
            />
          ) : (
            <LinkRow href={hrefFor(selected, selected)} Icon={CalendarDays} label="Lihat kalender" />
          )}

          <LinkButton href={`/family/care/reminders/new?kelompok=${group}&tanggal=${selected}`} className="w-full">
            <CirclePlus aria-hidden size={23} strokeWidth={1.8} />
            Tambah pengingat
          </LinkButton>
          {footnote && (
            <p className="flex items-center gap-4 text-center text-[0.9375rem] text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
              {footnote}
            </p>
          )}

          {reminders.length > 0 && (
            <section aria-labelledby="semua-jadwal" className="pt-3">
              <SectionTitle id="semua-jadwal" className="mb-4">
                Semua jadwal
              </SectionTitle>
              <ul className="space-y-3">
                {reminders.map(({ id, kind, title: name, at_time, repeats, starts_on, is_active }) => (
                  <li key={id}>
                    <LinkRow
                      href={`/family/care/reminders/${id}`}
                      Icon={KINDS[kind].Icon}
                      label={name}
                      description={[
                        is_active ? undefined : "Dimatikan",
                        repeats === "once" ? formatDay(starts_on) : REPEATS[repeats].label,
                        formatTime(at_time),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="text-sm text-muted">
            Supaya pengingat muncul di HP walau BHAKTI ditutup, nyalakan{" "}
            <Link href="/settings#notifikasi" className="font-semibold text-link underline underline-offset-2">
              notifikasi
            </Link>
            . Untuk jadwal yang penting, simpan juga ke kalender HP supaya ada alarm cadangan.
          </p>
        </div>
      </div>
    </>
  );
}
