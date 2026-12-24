import "server-only";
import { requireDatabase } from "@/features/profile/account";
import { DEFAULT_SETTINGS, type QuranSettings } from "./settings";

export type ReadingProgress = { surah: number; ayah: number; read_at: string };
export type Bookmark = { surah: number; ayah: number };

/** Surah yang pernah dibaca, dari yang terbaru. */
export async function getReadingHistory(limit = 114): Promise<ReadingProgress[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("quran_reading_progress")
    .select("surah, ayah, read_at")
    .order("read_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Riwayat bacaan gagal dimuat", { cause: error });
  return data;
}

/** Penanda milik pengguna, dari yang terbaru. Isi `surah` untuk satu surah saja. */
export async function getBookmarks(surah?: number): Promise<Bookmark[]> {
  const supabase = await requireDatabase();
  let query = supabase.from("quran_bookmarks").select("surah, ayah").order("created_at", { ascending: false });
  if (surah) query = query.eq("surah", surah);
  const { data, error } = await query;
  if (error) throw new Error("Penanda gagal dimuat", { cause: error });
  return data;
}

/** Ayat terakhir yang dibaca di satu surah. */
export async function getLastAyah(surah: number): Promise<number | undefined> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("quran_reading_progress").select("ayah").eq("surah", surah).maybeSingle();
  if (error) throw new Error("Posisi bacaan gagal dimuat", { cause: error });
  return data?.ayah;
}

export async function getQuranSettings(): Promise<QuranSettings> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("quran_settings")
    .select("font_size, show_translation")
    .maybeSingle<QuranSettings>();
  if (error) throw new Error("Pengaturan bacaan gagal dimuat", { cause: error });
  return data ?? DEFAULT_SETTINGS;
}
