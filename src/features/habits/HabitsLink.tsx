import { ListChecks } from "lucide-react";
import { LinkRow } from "@/components/ui/LinkRow";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";
import { getHabitLogs, getHabits } from "./data";
import { getHabitsOn } from "./schedule";

/** Ringkasan kebiasaan hari ini, dipakai di Beranda dan halaman Misi. */
export async function HabitsLink() {
  const { preferences } = await requireAccount();
  const today = getToday(preferences.timezone);
  const [habits, logs] = await Promise.all([getHabits(), getHabitLogs(today, today)]);
  const due = getHabitsOn(habits, today);
  const done = due.filter(({ id }) => logs.some(({ habit_id }) => habit_id === id)).length;

  return (
    <LinkRow
      href="/missions/habits"
      Icon={ListChecks}
      label="Kebiasaan baik"
      description={
        due.length > 0
          ? `${done} dari ${due.length} dilakukan hari ini`
          : habits.length > 0
            ? "Tidak ada jadwal hari ini"
            : "Mulai dari satu yang kecil"
      }
    />
  );
}
