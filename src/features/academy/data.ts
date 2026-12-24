import "server-only";
import { requireDatabase } from "@/features/profile/account";

export type LessonProgress = { lesson_id: string; step: number; completed_at: string | null };

/** Kemajuan belajar, yang terakhir dibuka lebih dulu. */
export async function getLessonProgress(): Promise<LessonProgress[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("lesson_progress")
    .select("lesson_id, step, completed_at")
    .order("updated_at", { ascending: false });
  if (error) throw new Error("Kemajuan belajar gagal dimuat", { cause: error });
  return data;
}
