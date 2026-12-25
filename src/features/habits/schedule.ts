import { getWeek, getWeekdayIndex } from "../../lib/dates.ts";
import type { Habit } from "./config.ts";

export type HabitLog = { habit_id: string; day: string };

/** Kebiasaan yang dijadwalkan pada tanggal itu. */
export const getHabitsOn = (habits: Habit[], day: string) =>
  habits.filter(({ is_active, days }) => is_active && days.includes(getWeekdayIndex(day)));

/** Kemajuan satu kebiasaan dalam pekan yang memuat `today`. Hari tambahan di luar jadwal tetap dihitung. */
export function getWeekProgress(habit: Habit, logs: HabitLog[], today: string) {
  const week = getWeek(today);
  const done = logs.filter(({ habit_id, day }) => habit_id === habit.id && week.includes(day)).length;
  const target = habit.days.length;
  return { done, target, percent: Math.min(100, Math.round((done / target) * 100)) };
}
