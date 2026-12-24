"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import type { FormState } from "@/lib/auth/actions";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { getToday, isDay } from "@/lib/dates";
import { collectErrors, readText } from "@/lib/forms";
import {
  KINDS,
  REPEATS,
  getReminderHome,
  normalizePhone,
  validateCareNote,
  validateContactLabel,
  validatePhone,
  validateReminderNote,
  validateReminderTitle,
  validateTime,
} from "./config";

type ActionResult = { error?: string };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EXPIRED: ActionResult = { error: "Data ini sudah tidak tersedia. Muat ulang halaman." };

function finish(error: { message: string } | null): ActionResult {
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}

/** Membuat pengingat baru, atau mengubah yang lama jika formulir memuat `id`. */
export async function saveReminder(_previous: FormState, formData: FormData): Promise<FormState> {
  const { preferences } = await requireAccount();
  const id = readText(formData, "id");
  const kind = readText(formData, "kind");
  const title = readText(formData, "title");
  const note = readText(formData, "note");
  const time = readText(formData, "at_time");
  const repeats = readText(formData, "repeats");
  const startsOn = readText(formData, "starts_on");
  const endsOn = repeats === "once" ? "" : readText(formData, "ends_on");

  const invalid = collectErrors({
    title: validateReminderTitle(title),
    note: validateReminderNote(note),
    at_time: validateTime(time),
    repeats: isOption(REPEATS, repeats) ? undefined : "Pilih pengulangan.",
    starts_on: isDay(startsOn) ? undefined : "Pilih tanggal.",
    ends_on: !endsOn || (isDay(endsOn) && endsOn >= startsOn) ? undefined : "Pilih tanggal setelah tanggal mulai.",
  });
  if (invalid) return invalid;
  if (!isOption(KINDS, kind) || (id && !UUID.test(id))) return { status: "error", message: EXPIRED.error };

  const values = {
    title: title.trim(),
    note: note.trim() || null,
    at_time: time,
    repeats,
    starts_on: startsOn,
    ends_on: endsOn || null,
  };
  const supabase = await requireDatabase();
  if (id) {
    const { data, error } = await supabase.from("care_reminders").update(values).eq("id", id).select("id");
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
    if (data.length === 0) return { status: "error", message: EXPIRED.error };
  } else {
    const { error } = await supabase.from("care_reminders").insert({ kind, ...values });
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
  }

  revalidatePath("/", "layout");
  // Pengingat untuk hari depan langsung terlihat setelah disimpan.
  const today = getToday(preferences.timezone);
  redirect(getReminderHome(kind, startsOn > today ? startsOn : today));
}

/** Menyalakan pengingat bawaan di halaman Doa & Pengingat. */
export async function addDefaultReminder(kind: "prayer" | "contact"): Promise<ActionResult> {
  const { preferences } = await requireAccount();
  if (kind !== "prayer" && kind !== "contact") return EXPIRED;
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("care_reminders")
    .insert({ kind, ...KINDS[kind].defaults, starts_on: getToday(preferences.timezone) });
  return finish(error);
}

export async function setReminderActive(id: string, isActive: boolean): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return EXPIRED;
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("care_reminders")
    .update({ is_active: isActive === true })
    .eq("id", id);
  return finish(error);
}

export async function deleteReminder(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return EXPIRED;
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("care_reminders").delete().eq("id", id).select("kind");
  const result = finish(error);
  if (result.error) return result;
  const kind = data?.[0]?.kind ?? "";
  redirect(isOption(KINDS, kind) ? getReminderHome(kind) : "/family/care");
}

export async function setReminderLogged(id: string, day: string, isLogged: boolean): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id) || !isDay(day)) return EXPIRED;
  const supabase = await requireDatabase();
  if (!isLogged) {
    const { error } = await supabase.from("care_logs").delete().eq("reminder_id", id).eq("day", day);
    return finish(error);
  }
  const { error } = await supabase.from("care_logs").insert({ reminder_id: id, day });
  // 23505 = sudah tercatat, misalnya karena tombol diketuk dua kali.
  return finish(error?.code === "23505" ? null : error);
}

/** Menunda pengingat hari ini saja. Batas waktunya dihitung di database. */
export async function snoozeReminder(id: string, minutes: number): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return EXPIRED;
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("snooze_reminder", { p_reminder: id, p_minutes: minutes });
  return finish(error);
}

export async function cancelSnooze(id: string, day: string): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id) || !isDay(day)) return EXPIRED;
  const supabase = await requireDatabase();
  const { error } = await supabase.from("care_snoozes").delete().eq("reminder_id", id).eq("day", day);
  return finish(error);
}

export async function addContact(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  const label = readText(formData, "label");
  const phone = readText(formData, "phone");
  const invalid = collectErrors({ label: validateContactLabel(label), phone: validatePhone(phone) });
  if (invalid) return invalid;

  const supabase = await requireDatabase();
  const { error } = await supabase.from("care_contacts").insert({ label: label.trim(), phone: normalizePhone(phone) });
  const result = finish(error);
  return result.error ? { status: "error", message: result.error } : { status: "success" };
}

export async function deleteContact(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return EXPIRED;
  const supabase = await requireDatabase();
  const { error } = await supabase.from("care_contacts").delete().eq("id", id);
  return finish(error);
}

export async function addCareNote(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  const body = readText(formData, "body");
  const invalid = collectErrors({ body: validateCareNote(body) });
  if (invalid) return invalid;

  const supabase = await requireDatabase();
  const { error } = await supabase.from("care_notes").insert({ body: body.trim() });
  const result = finish(error);
  return result.error ? { status: "error", message: result.error } : { status: "success" };
}

export async function deleteCareNote(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return EXPIRED;
  const supabase = await requireDatabase();
  const { error } = await supabase.from("care_notes").delete().eq("id", id);
  return finish(error);
}
