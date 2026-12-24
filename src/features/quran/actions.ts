"use server";

import { revalidatePath } from "next/cache";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { isAyah } from "./catalog";
import { isQuranSettings, type QuranSettings } from "./settings";

type ActionResult = { error?: string };

const INVALID: ActionResult = { error: "Data ini tidak dikenali. Muat ulang halaman." };
const toResult = (error: { message: string } | null): ActionResult =>
  error ? { error: getDatabaseErrorMessage(error) } : {};

/** Dipanggil diam-diam selama membaca, jadi halaman sengaja tidak dimuat ulang. */
export async function saveReadingPosition(surah: number, ayah: number): Promise<ActionResult> {
  await requireAccount();
  if (!isAyah(surah, ayah)) return INVALID;
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("quran_reading_progress")
    .upsert({ surah, ayah, read_at: new Date().toISOString() });
  return toResult(error);
}

export async function setBookmark(surah: number, ayah: number, isBookmarked: boolean): Promise<ActionResult> {
  await requireAccount();
  if (!isAyah(surah, ayah)) return INVALID;
  const supabase = await requireDatabase();
  const bookmarks = supabase.from("quran_bookmarks");
  const { error } =
    isBookmarked === true
      ? await bookmarks.insert({ surah, ayah })
      : await bookmarks.delete().eq("surah", surah).eq("ayah", ayah);
  if (!error) revalidatePath("/worship/quran", "layout");
  // 23505: ayatnya sudah ditandai, misalnya dari perangkat lain. Hasil akhirnya sama.
  return error?.code === "23505" ? {} : toResult(error);
}

export async function saveQuranSettings(settings: QuranSettings): Promise<ActionResult> {
  await requireAccount();
  if (!isQuranSettings(settings)) return INVALID;
  const { font_size, show_translation } = settings;
  const supabase = await requireDatabase();
  const { error } = await supabase.from("quran_settings").upsert({ font_size, show_translation });
  if (!error) revalidatePath("/worship/quran", "layout");
  return toResult(error);
}

export async function clearReadingHistory(): Promise<ActionResult> {
  await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase.from("quran_reading_progress").delete().gte("surah", 1);
  if (!error) revalidatePath("/worship", "layout");
  return toResult(error);
}
