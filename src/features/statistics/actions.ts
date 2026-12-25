"use server";

import { revalidatePath } from "next/cache";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";

/** 0 berarti tanpa target. */
export async function setWeeklyTarget(target: number): Promise<{ error?: string }> {
  const { user } = await requireAccount();
  if (!Number.isInteger(target) || target < 0 || target > 7) return { error: "Pilih target dari daftar." };
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("user_preferences")
    .update({ weekly_target: target || null })
    .eq("user_id", user.id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}
