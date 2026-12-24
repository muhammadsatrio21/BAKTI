"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { normalizeCode } from "@/features/family/consent";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import type { FormState } from "@/lib/auth/actions";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { isDay } from "@/lib/dates";
import { collectErrors, readText } from "@/lib/forms";
import {
  ACTIVITY_KINDS,
  validateAppreciation,
  validateFamilyCode,
  validateFamilyName,
  validateNote,
  validateRelation,
  validateTarget,
  validateTitle,
} from "./config";

type ActionResult = { error?: string };
export type InviteState = FormState & { invite?: { code: string; familyName: string; invitedBy: string } };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EXPIRED = "Data ini sudah tidak tersedia. Muat ulang halaman.";

function finish(error: { message: string } | null): ActionResult {
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}

const toFormState = ({ error }: ActionResult): FormState =>
  error ? { status: "error", message: error } : { status: "success" };

/** Semua hak akses diperiksa lagi oleh fungsi dan aturan RLS di database. */
async function call(name: string, args?: Record<string, unknown>): Promise<ActionResult> {
  await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc(name, args);
  return finish(error);
}

export async function createFamily(_previous: FormState, formData: FormData): Promise<FormState> {
  const name = readText(formData, "family_name");
  const relation = readText(formData, "relation");
  const invalid = collectErrors({ family_name: validateFamilyName(name), relation: validateRelation(relation) });
  return invalid ?? toFormState(await call("create_family", { p_name: name.trim(), p_relation: relation }));
}

export async function previewInvite(_previous: InviteState, formData: FormData): Promise<InviteState> {
  await requireAccount();
  const rawCode = readText(formData, "family_code");
  const codeError = validateFamilyCode(rawCode);
  if (codeError) return { status: "error", fieldErrors: { family_code: codeError } };

  const code = normalizeCode(rawCode);
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .rpc("preview_family_code", { p_code: code })
    .maybeSingle<{ family_name: string; invited_by: string }>();
  if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
  if (!data) {
    return {
      status: "error",
      fieldErrors: { family_code: getDatabaseErrorMessage({ message: "family_code_invalid" }) },
    };
  }
  return { status: "success", invite: { code, familyName: data.family_name, invitedBy: data.invited_by } };
}

export async function joinFamily(_previous: FormState, formData: FormData): Promise<FormState> {
  const relation = readText(formData, "join_relation");
  const invalid = collectErrors({ join_relation: validateRelation(relation) });
  if (invalid) return invalid;
  const code = normalizeCode(readText(formData, "approved_code"));
  return toFormState(await call("join_family", { p_code: code, p_relation: relation }));
}

export async function renameFamily(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  const id = readText(formData, "family_id");
  const name = readText(formData, "family_name");
  const invalid = collectErrors({ family_name: validateFamilyName(name) });
  if (invalid) return invalid;
  if (!UUID.test(id)) return { status: "error", message: EXPIRED };
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("families").update({ name: name.trim() }).eq("id", id).select("id");
  if (!error && data.length === 0) return { status: "error", message: EXPIRED };
  const result = finish(error);
  return result.error ? toFormState(result) : { status: "success", message: "Nama ruang sudah diganti." };
}

export async function setRelation(relation: string): Promise<ActionResult> {
  const error = validateRelation(relation);
  return error ? { error } : call("set_family_relation", { p_relation: relation });
}

export const createInvite = async () => call("create_family_code");
export const cancelInvite = async () => call("cancel_family_code");

export async function addChild(childId: string): Promise<ActionResult> {
  return UUID.test(childId) ? call("add_child_to_family", { p_child: childId }) : { error: EXPIRED };
}

export async function removeMember(userId: string): Promise<ActionResult> {
  return UUID.test(userId) ? call("remove_family_member", { p_user: userId }) : { error: EXPIRED };
}

export async function leaveFamily(): Promise<ActionResult> {
  const { user } = await requireAccount();
  const result = await call("remove_family_member", { p_user: user.id });
  if (result.error) return result;
  redirect("/family/room");
}

/** Membuat agenda baru, atau mengubah yang lama jika formulir memuat `id`. */
export async function saveActivity(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  const id = readText(formData, "id");
  const kind = readText(formData, "kind");
  const title = readText(formData, "title");
  const note = readText(formData, "note");
  const day = readText(formData, "day");
  const time = readText(formData, "at_time");

  const invalid = collectErrors({
    kind: isOption(ACTIVITY_KINDS, kind) ? undefined : "Pilih jenis agenda.",
    title: validateTitle(title),
    note: validateNote(note),
    day: isDay(day) ? undefined : "Pilih tanggal.",
    at_time: !time || /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? undefined : "Pilih jam.",
  });
  if (invalid) return invalid;
  if (id && !UUID.test(id)) return { status: "error", message: EXPIRED };

  const values = { kind, title: title.trim(), note: note.trim() || null, day, at_time: time || null };
  const supabase = await requireDatabase();
  if (id) {
    const { data, error } = await supabase.from("family_activities").update(values).eq("id", id).select("id");
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
    if (data.length === 0) return { status: "error", message: EXPIRED };
  } else {
    const { error } = await supabase.from("family_activities").insert(values);
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
  }
  revalidatePath("/", "layout");
  redirect(`/family/room/agenda?tanggal=${day}`);
}

export async function setActivityDone(id: string, isDone: boolean): Promise<ActionResult> {
  if (!UUID.test(id)) return { error: EXPIRED };
  return call("set_family_activity_done", { p_activity: id, p_done: isDone === true });
}

export async function deleteActivity(id: string): Promise<ActionResult> {
  const result = await remove("family_activities", id);
  if (result.error) return result;
  redirect("/family/room/agenda");
}

export async function addGoal(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  const title = readText(formData, "goal_title");
  const target = readText(formData, "goal_target");
  const invalid = collectErrors({ goal_title: validateTitle(title), goal_target: validateTarget(target) });
  if (invalid) return invalid;
  const supabase = await requireDatabase();
  const { error } = await supabase.from("family_goals").insert({ title: title.trim(), target: Number(target) });
  return toFormState(finish(error));
}

export async function changeGoalProgress(id: string, amount: 1 | -1): Promise<ActionResult> {
  if (!UUID.test(id)) return { error: EXPIRED };
  return call("add_family_goal_progress", { p_goal: id, p_amount: amount === 1 ? 1 : -1 });
}

export const deleteGoal = async (id: string) => remove("family_goals", id);
export const deleteAppreciation = async (id: string) => remove("family_appreciations", id);

export async function sendAppreciation(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  const recipient = readText(formData, "recipient");
  const message = readText(formData, "message");
  const invalid = collectErrors({
    recipient: UUID.test(recipient) ? undefined : "Pilih penerima.",
    message: validateAppreciation(message),
  });
  if (invalid) return invalid;
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("family_appreciations")
    .insert({ recipient_id: recipient, message: message.trim() });
  return toFormState(finish(error));
}

async function remove(table: "family_activities" | "family_goals" | "family_appreciations", id: string) {
  await requireAccount();
  if (!UUID.test(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.from(table).delete().eq("id", id);
  return finish(error);
}
