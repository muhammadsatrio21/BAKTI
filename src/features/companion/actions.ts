"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { isUuid } from "@/lib/ids";

type ActionResult = { error?: string };

/** Dipakai saat pertama kali menyetujui penjelasan, dan saat mengubah pilihan riwayat. */
export async function setSaveHistory(isSaved: boolean): Promise<ActionResult> {
  await requireAccount();
  const supabase = await requireDatabase();
  const updated = await supabase
    .from("ai_settings")
    .update({ save_history: isSaved === true })
    .select("save_history");
  if (updated.error) return { error: getDatabaseErrorMessage(updated.error) };
  if (updated.data.length === 0) {
    const { error } = await supabase.from("ai_settings").insert({ save_history: isSaved === true });
    if (error) return { error: getDatabaseErrorMessage(error) };
  }
  revalidatePath("/sahabat-ai");
  return {};
}

export async function deleteConversation(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: "Percakapan ini sudah tidak tersedia. Muat ulang halaman." };
  const supabase = await requireDatabase();
  const { error } = await supabase.from("ai_conversations").delete().eq("id", id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/sahabat-ai");
  redirect("/sahabat-ai");
}

export async function deleteAllConversations(): Promise<ActionResult> {
  const { user } = await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase.from("ai_conversations").delete().eq("user_id", user.id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/sahabat-ai");
  redirect("/sahabat-ai");
}
