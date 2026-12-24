import "server-only";
import { cache } from "react";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import type { Reminder } from "./agenda";
import { getAvailableKinds } from "./config";

const REMINDER_COLUMNS = "id, kind, title, note, at_time, repeats, starts_on, ends_on, is_active";

export type Contact = { id: string; label: string; phone: string };
export type CareNote = { id: string; body: string; created_at: string };

/**
 * Setiap kueri dibatasi oleh aturan RLS: hanya baris milik pengguna yang sedang masuk.
 * Pengingat yang tidak sesuai kondisi keluarga, misalnya menelepon orang tua yang sudah wafat, disembunyikan.
 */
export const getReminders = cache(async (): Promise<Reminder[]> => {
  const { preferences } = await requireAccount();
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("care_reminders").select(REMINDER_COLUMNS).order("at_time");
  if (error) throw new Error("Pengingat gagal dimuat", { cause: error });
  const kinds = getAvailableKinds(preferences);
  return (data as Reminder[]).filter(({ kind }) => kinds.includes(kind));
});

export async function getReminder(id: string): Promise<Reminder | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("care_reminders")
    .select(REMINDER_COLUMNS)
    .eq("id", id)
    .maybeSingle<Reminder>();
  if (error) throw new Error("Pengingat gagal dimuat", { cause: error });
  return data;
}

/** Id pengingat yang sudah ditandai pada tanggal itu. */
export const getLoggedIds = cache(async (day: string): Promise<Set<string>> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("care_logs").select("reminder_id").eq("day", day);
  if (error) throw new Error("Catatan pengingat gagal dimuat", { cause: error });
  return new Set(data.map(({ reminder_id }) => reminder_id as string));
});

/** Jam baru untuk pengingat yang ditunda pada tanggal itu, menurut id pengingatnya. */
export async function getSnoozes(day: string): Promise<Map<string, string>> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("care_snoozes").select("reminder_id, at_time").eq("day", day);
  if (error) throw new Error("Penundaan gagal dimuat", { cause: error });
  return new Map(data.map(({ reminder_id, at_time }) => [reminder_id as string, at_time as string]));
}

export async function getContacts(): Promise<Contact[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("care_contacts").select("id, label, phone").order("created_at");
  if (error) throw new Error("Kontak gagal dimuat", { cause: error });
  return data;
}

export async function getCareNotes(limit = 50): Promise<CareNote[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("care_notes")
    .select("id, body, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Catatan gagal dimuat", { cause: error });
  return data;
}
