"use server";

import { revalidatePath } from "next/cache";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";

type ActionResult = { error?: string };

function finish(error: { message: string } | null): ActionResult {
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/settings");
  return {};
}

/** Menyimpan alamat push perangkat ini. Bentuk alamat dan kuncinya diperiksa di database. */
export async function saveDevice(endpoint: string, p256dh: string, auth: string): Promise<ActionResult> {
  await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("save_push_subscription", {
    p_endpoint: String(endpoint),
    p_p256dh: String(p256dh),
    p_auth: String(auth),
  });
  return finish(error);
}

export async function removeDevice(): Promise<ActionResult> {
  const { user } = await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase.from("push_subscriptions").delete().eq("user_id", user.id);
  return finish(error);
}

export async function setShowDetails(showDetails: boolean): Promise<ActionResult> {
  const { user } = await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("push_subscriptions")
    .update({ show_details: showDetails === true })
    .eq("user_id", user.id);
  return finish(error);
}
