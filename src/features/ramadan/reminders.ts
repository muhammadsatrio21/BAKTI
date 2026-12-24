import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readPrayerSettings } from "@/features/prayer/view";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { addDays } from "@/lib/dates";
import { getReminderTimes } from "./config";

type SavedGoal = { hijri_year: number; starts_on: string; sahur_lead: number | null; iftar_times: string[] | null };

/**
 * Menghitung ulang jam pengingat Ramadan setelah kota atau metodenya diganti.
 * Mengembalikan pesan kesalahan, atau `undefined` jika berhasil.
 */
export async function updateRamadanTimes(
  supabase: SupabaseClient,
  preferences: { city: string | null; prayer_method: string },
): Promise<string | undefined> {
  const { data, error } = await supabase
    .from("ramadan_goals")
    .select("hijri_year, starts_on, sahur_lead, iftar_times")
    .gte("starts_on", addDays(new Date().toISOString().slice(0, 10), -31));
  if (error) return getDatabaseErrorMessage(error);

  const settings = readPrayerSettings(preferences);
  for (const { hijri_year, starts_on, sahur_lead, iftar_times } of data as SavedGoal[]) {
    if (sahur_lead === null && iftar_times === null) continue;
    const times = settings && getReminderTimes(settings.city, settings.method, starts_on, sahur_lead ?? 30);
    const updated = await supabase
      .from("ramadan_goals")
      .update({
        // Tanpa kota, jamnya tidak bisa dihitung, jadi pengingatnya dimatikan.
        sahur_lead: times ? sahur_lead : null,
        sahur_times: times && sahur_lead !== null ? times.sahur : null,
        iftar_times: times && iftar_times !== null ? times.iftar : null,
      })
      .eq("hijri_year", hijri_year);
    if (updated.error) return getDatabaseErrorMessage(updated.error);
  }
}
