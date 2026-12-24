import "server-only";
import { cache } from "react";
import { requireDatabase } from "@/features/profile/account";
import type { Habit } from "./config";
import type { HabitLog } from "./schedule";

const COLUMNS = "id, kind, title, days, remind_at, is_active";

/** Setiap kueri dibatasi oleh aturan RLS: hanya baris milik pengguna yang sedang masuk. */
export const getHabits = cache(async (): Promise<Habit[]> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("habits").select(COLUMNS).order("created_at");
  if (error) throw new Error("Kebiasaan gagal dimuat", { cause: error });
  return data as Habit[];
});

export async function getHabit(id: string): Promise<Habit | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("habits").select(COLUMNS).eq("id", id).maybeSingle<Habit>();
  if (error) throw new Error("Kebiasaan gagal dimuat", { cause: error });
  return data;
}

/** Catatan dari `from` sampai `to`. Paling banyak 20 kebiasaan selama 31 hari, jadi di bawah batas 1000 baris. */
export const getHabitLogs = cache(async (from: string, to: string): Promise<HabitLog[]> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("habit_logs").select("habit_id, day").gte("day", from).lte("day", to);
  if (error) throw new Error("Catatan kebiasaan gagal dimuat", { cause: error });
  return data;
});
