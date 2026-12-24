"use server";

import { revalidatePath } from "next/cache";
import { requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { requireStories } from "./access";
import { getStories } from "./stories";

type StoryMark = "read_at" | "bookmarked_at";

/** Menandai kisah selesai dibaca atau disimpan, atau membatalkannya. */
export async function setStoryMark(storyId: string, mark: StoryMark, isOn: boolean): Promise<{ error?: string }> {
  const { profile } = await requireStories();
  const isKnown = getStories(profile.age_group).some(([id]) => id === storyId);
  if (!isKnown || (mark !== "read_at" && mark !== "bookmarked_at")) {
    return { error: "Kisah ini tidak tersedia. Muat ulang halaman." };
  }

  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("story_progress")
    .upsert({ story_id: storyId, [mark]: isOn === true ? new Date().toISOString() : null });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/stories", "layout");
  return {};
}
