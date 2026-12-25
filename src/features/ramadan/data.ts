import "server-only";
import { cache } from "react";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getToday } from "@/lib/dates";
import { estimateRamadan, getPhase, type RamadanGoal, type RamadanLog } from "./config";

type GoalRow = Omit<RamadanGoal, "hasIftarReminder"> & { iftar_times: string[] | null };

/** Aturan RLS membatasi setiap kueri pada data pengguna yang sedang masuk. */
export const getGoals = cache(async (): Promise<RamadanGoal[]> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("ramadan_goals")
    .select("hijri_year, starts_on, days, pages_per_day, sahur_lead, iftar_times")
    .order("hijri_year", { ascending: false });
  if (error) throw new Error("Data Ramadan gagal dimuat", { cause: error });
  return (data as GoalRow[]).map(({ iftar_times, ...goal }) => ({ ...goal, hasIftarReminder: iftar_times !== null }));
});

export async function getRamadanLogs(): Promise<RamadanLog[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("ramadan_activity_logs")
    .select("hijri_year, day, kind, amount")
    .order("day", { ascending: false })
    .limit(1000);
  if (error) throw new Error("Catatan Ramadan gagal dimuat", { cause: error });
  return data as RamadanLog[];
}

/** Ramadan yang sedang berjalan atau berikutnya, beserta pengaturan pengguna jika sudah ada. */
export async function getCurrentRamadan() {
  const { preferences } = await requireAccount();
  const today = getToday(preferences.timezone);
  const estimate = estimateRamadan(today);
  const goals = await getGoals();
  const goal = goals.find(({ hijri_year }) => hijri_year === estimate.year);
  const range = goal ?? { starts_on: estimate.startsOn, days: 30 as const };
  return { today, estimate, goal, goals, range, phase: getPhase(today, range) };
}
