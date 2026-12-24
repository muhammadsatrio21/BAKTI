"use server";

import { revalidatePath } from "next/cache";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { LESSONS } from "./lessons";

/** Menyimpan langkah terakhir. `isCompleted` dikirim saat langkah penutup diselesaikan. */
export async function saveLessonStep(lessonId: string, step: number, isCompleted: boolean): Promise<{ error?: string }> {
  await requireAccount();
  const lesson = Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : undefined;
  if (!lesson || !Number.isInteger(step) || step < 1 || step > lesson.steps.length) {
    return { error: "Pelajaran ini tidak tersedia. Muat ulang halaman." };
  }

  const now = new Date().toISOString();
  const supabase = await requireDatabase();
  const { error } = await supabase.from("lesson_progress").upsert({
    lesson_id: lessonId,
    step,
    updated_at: now,
    // Pelajaran yang pernah selesai tetap selesai walau dibaca ulang.
    ...(isCompleted === true ? { completed_at: now } : {}),
  });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}
