import "server-only";
import { requireDatabase } from "@/features/profile/account";

export type StoryProgress = { story_id: string; read_at: string | null; bookmarked_at: string | null };

/** Penanda dan riwayat baca milik pengguna. */
export async function getStoryProgress(): Promise<Map<string, StoryProgress>> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("story_progress").select("story_id, read_at, bookmarked_at");
  if (error) throw new Error("Riwayat kisah gagal dimuat", { cause: error });
  return new Map((data as StoryProgress[]).map((item) => [item.story_id, item]));
}
