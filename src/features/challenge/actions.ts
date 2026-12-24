"use server";

import { revalidatePath } from "next/cache";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";

type ActionResult = { error?: string };

/** Urutan hari, pilihan misi, dan XP ditentukan fungsi database, bukan dari browser. */
async function run(name: "start_challenge" | "complete_challenge_day" | "swap_challenge_mission"): Promise<ActionResult> {
  await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc(name);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}

export const startChallenge = async () => run("start_challenge");
export const completeChallengeDay = async () => run("complete_challenge_day");
export const swapChallengeMission = async () => run("swap_challenge_mission");
