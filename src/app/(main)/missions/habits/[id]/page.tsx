import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { MonthPicker } from "@/components/ui/Calendar";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { ReminderToggle } from "@/features/care/ReminderToggle";
import { deleteHabit, setHabitActive } from "@/features/habits/actions";
import { getHabit, getHabitLogs } from "@/features/habits/data";
import { HabitForm } from "@/features/habits/HabitForm";
import { requireAccount } from "@/features/profile/account";
import { getMonth, getToday, isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Ubah kebiasaan" };

export default async function HabitPage({ params, searchParams }: PageProps<"/missions/habits/[id]">) {
  const { preferences } = await requireAccount();
  const [{ id }, { bulan }] = await Promise.all([params, searchParams]);
  const today = getToday(preferences.timezone);
  const month = isDay(bulan) && bulan <= today ? bulan : today;
  const days = getMonth(month);

  const habit = /^[0-9a-f-]{36}$/i.test(id) ? await getHabit(id) : null;
  if (!habit) notFound();
  const logs = await getHabitLogs(days[0], days[days.length - 1]);
  const done = new Set(logs.filter(({ habit_id }) => habit_id === habit.id).map(({ day }) => day));

  return (
    <>
      <PageHeader title={habit.title} back={{ href: "/missions/habits", label: "Kebiasaan baik" }} />
      <div className="page-split lg:items-start">
        <Card>
          <HabitForm habit={habit} />
        </Card>
        <div className="space-y-5">
          <section aria-labelledby="riwayat" className="space-y-3">
            <h2 id="riwayat" className="font-heading text-lg font-semibold">
              {done.size} hari dilakukan bulan ini
            </h2>
            <MonthPicker
              today={today}
              max={today}
              month={month}
              describe={(day) => (done.has(day) ? "dilakukan" : "tidak ada catatan")}
              isMarked={(day) => done.has(day)}
              hrefFor={(day) => `/missions/habits?tanggal=${day}`}
              hrefForMonth={(shown) => `/missions/habits/${habit.id}?bulan=${shown}`}
            />
          </section>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Kebiasaan aktif</p>
                <p className="text-[0.9375rem] text-muted">Matikan untuk istirahat dulu. Riwayatnya tetap tersimpan.</p>
              </div>
              <ReminderToggle
                label="Kebiasaan aktif"
                isOn={habit.is_active}
                action={setHabitActive.bind(null, habit.id)}
              />
            </div>
            <div className="mt-3 border-t border-line pt-2">
              <ConfirmAction
                label="Hapus kebiasaan"
                question="Kebiasaan ini dan seluruh riwayatnya akan dihapus permanen."
                confirmLabel="Hapus"
                action={deleteHabit.bind(null, habit.id)}
              />
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
