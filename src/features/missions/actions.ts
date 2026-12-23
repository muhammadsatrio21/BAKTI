"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import type { FormState } from "@/lib/auth/actions";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { collectErrors, readText } from "@/lib/forms";
import { CATEGORIES, validateInitiativeNote, validateInitiativeTitle } from "./config";

export type ActionResult = { error?: string };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EXPIRED: ActionResult = { error: "Data ini sudah tidak tersedia. Muat ulang halaman." };

/** XP dihitung di database, bukan di sini, sehingga tidak bisa diubah dari browser. */
export async function setMissionDone(id: string, isDone: boolean): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return EXPIRED;
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("set_mission_done", { p_assignment: id, p_done: isDone === true });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}

export async function swapMission(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return EXPIRED;
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("swap_mission", { p_assignment: id });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  redirect(`/missions/${data}`);
}

export async function addInitiative(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  const title = readText(formData, "title");
  const category = readText(formData, "category");
  const note = readText(formData, "note");
  const happenedOn = readText(formData, "happened_on");

  const invalid = collectErrors({
    title: validateInitiativeTitle(title),
    category: Object.hasOwn(CATEGORIES, category) ? undefined : "Pilih kategori.",
    note: validateInitiativeNote(note),
    happened_on: /^\d{4}-\d{2}-\d{2}$/.test(happenedOn) ? undefined : "Pilih tanggal.",
  });
  if (invalid) return invalid;

  const supabase = await requireDatabase();
  const { data: xp, error } = await supabase.rpc("add_initiative", {
    p_title: title,
    p_category: category,
    p_note: note,
    p_happened_on: happenedOn,
    p_is_shared: formData.get("is_shared") === "on",
  });
  if (error) return { status: "error", message: getDatabaseErrorMessage(error) };

  revalidatePath("/", "layout");
  redirect(`/missions/initiative?tersimpan=${xp > 0 ? "xp" : "ya"}`);
}

export async function deleteInitiative(id: string): Promise<ActionResult> {
  const { user } = await requireAccount();
  if (!UUID.test(id)) return EXPIRED;
  const supabase = await requireDatabase();
  const { error } = await supabase.from("initiative_logs").delete().eq("id", id).eq("user_id", user.id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}
