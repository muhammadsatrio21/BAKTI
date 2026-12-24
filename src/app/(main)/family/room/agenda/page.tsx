import { CirclePlus } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { MonthPicker } from "@/components/ui/Calendar";
import { SectionTitle } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/LinkButton";
import { ActivityCard } from "@/features/family-room/ActivityCard";
import { getActivities, getFamily } from "@/features/family-room/data";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp } from "@/features/profile/options";
import { formatWeekdayLong, getMonth, getToday, isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Kalender keluarga" };

export default async function FamilyAgendaPage({ searchParams }: PageProps<"/family/room/agenda">) {
  const [{ user, profile, preferences }, family] = await Promise.all([requireAccount(), getFamily()]);
  if (!family) redirect("/family/room");

  const { tanggal, bulan } = await searchParams;
  const today = getToday(preferences.timezone);
  const selected = isDay(tanggal) ? tanggal : today;
  const month = isDay(bulan) ? bulan : selected;
  const days = getMonth(month);

  const [inMonth, onDay] = await Promise.all([
    getActivities({ from: days[0], to: days[days.length - 1] }),
    getActivities({ from: selected, to: selected }),
  ]);
  const countOn = (day: string) => inMonth.filter((activity) => activity.day === day).length;
  const hrefFor = (day: string) => `/family/room/agenda?tanggal=${day}`;

  return (
    <>
      <PageHeader title="Kalender keluarga" back={{ href: "/family/room", label: family.name }} />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start lg:gap-6 xl:gap-8">
        <MonthPicker
          month={month}
          selected={selected}
          today={today}
          describe={(day) => `${countOn(day)} agenda`}
          isMarked={(day) => countOn(day) > 0}
          hrefFor={hrefFor}
          hrefForMonth={(shown) => `${hrefFor(selected)}&bulan=${shown}`}
        />
        <section aria-labelledby="hari" className="space-y-4">
          <SectionTitle id="hari">{selected === today ? "Hari ini" : formatWeekdayLong(selected)}</SectionTitle>
          {onDay.length === 0 ? (
            <p className="text-muted">Belum ada agenda pada tanggal ini.</p>
          ) : (
            <ul className="space-y-3">
              {onDay.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  canMark={selected <= today}
                  canEdit={isGrownUp(profile.age_group) || activity.created_by === user.id}
                />
              ))}
            </ul>
          )}
          <LinkButton href={`/family/room/activities/new?tanggal=${selected}`} className="w-full">
            <CirclePlus aria-hidden size={23} strokeWidth={1.8} />
            Tambah agenda
          </LinkButton>
          <p className="text-sm text-muted">
            Agenda ini terlihat oleh semua anggota ruang dan belum mengirim notifikasi ke HP.
          </p>
        </section>
      </div>
    </>
  );
}
