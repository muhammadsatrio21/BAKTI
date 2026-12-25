"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { isUuid } from "@/lib/ids";
import { CAPSULE_RECIPIENTS, validateDraft, type CapsuleInput } from "./config";

type ActionResult = { error?: string };
const EXPIRED = "Kapsul ini sudah tidak tersedia. Muat ulang halaman.";

function finish(error: { message: string } | null): ActionResult {
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family", "layout");
  return {};
}

/** Dipakai simpan otomatis selama kapsul masih draf. */
export async function saveCapsule(id: string, input: CapsuleInput): Promise<ActionResult> {
  await requireAccount();
  const { recipient, title, body, opens_on, remind } = input;
  if (!isUuid(id) || !isOption(CAPSULE_RECIPIENTS, recipient)) return { error: EXPIRED };
  if ([title, body, opens_on].some((value) => typeof value !== "string")) return { error: EXPIRED };
  const invalid = validateDraft(input);
  if (invalid) return { error: invalid };
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("save_capsule", {
    p_id: id,
    p_recipient: recipient,
    p_title: title.trim(),
    p_body: body,
    p_opens_on: opens_on || null,
    p_remind: remind === true,
  });
  return finish(error);
}

export async function lockCapsule(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("lock_capsule", { p_id: id });
  return finish(error);
}

export async function openCapsule(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("open_capsule", { p_id: id });
  return finish(error);
}

export async function setCapsuleReminder(id: string, remind: boolean): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("time_capsules")
    .update({ remind: remind === true })
    .eq("id", id);
  return finish(error);
}

export async function deleteCapsule(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.from("time_capsules").delete().eq("id", id);
  if (error) return finish(error);
  revalidatePath("/family", "layout");
  redirect("/family/time-capsule");
}
