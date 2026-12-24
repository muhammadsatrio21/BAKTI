import "server-only";
import { cache } from "react";
import { requireDatabase } from "@/features/profile/account";
import type { Progress } from "./badges";
import type { Category } from "./config";

export type Mission = {
  id: string;
  template_id: string;
  title: string;
  description: string;
  benefit: string;
  category: Category;
  minutes: number;
  xp: number;
  status: "assigned" | "completed";
};

export type Initiative = {
  id: string;
  user_id: string;
  title: string;
  category: Category;
  note: string | null;
  happened_on: string;
  is_shared: boolean;
};

export type Journey = { total_xp: number; today: string; active_dates: string[] };

/** Tiga misi hari ini. Database memilihkannya saat pertama kali dibuka setiap hari. */
export const getTodayMissions = cache(async (): Promise<Mission[]> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_today_missions");
  if (error) throw new Error("Misi gagal dimuat", { cause: error });
  return data as Mission[];
});

export const getJourney = cache(async (): Promise<Journey> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_journey").single<Journey>();
  if (error) throw new Error("Perjalanan gagal dimuat", { cause: error });
  return data;
});

export async function getProgress(): Promise<Progress> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_progress").single<Progress>();
  if (error) throw new Error("Pencapaian gagal dimuat", { cause: error });
  return data;
}

export async function getMyInitiatives(userId: string, limit = 20): Promise<Initiative[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("initiative_logs")
    .select("id, user_id, title, category, note, happened_on, is_shared")
    .eq("user_id", userId)
    .order("happened_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Catatan kebaikan gagal dimuat", { cause: error });
  return data;
}

export type HistoryItem = { id: string; title: string; day: string };

export async function getCompletedMissions(userId: string, limit = 10): Promise<HistoryItem[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("mission_assignments")
    .select("id, day, mission_templates (title)")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(limit)
    .overrideTypes<{ id: string; day: string; mission_templates: { title: string } }[], { merge: false }>();
  if (error) throw new Error("Riwayat gagal dimuat", { cause: error });
  return data.map(({ id, day, mission_templates }) => ({ id, day, title: mission_templates.title }));
}
