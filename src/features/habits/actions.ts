"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import type { FormState } from "@/lib/auth/actions";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { addDays, getToday, isDay } from "@/lib/dates";
import { collectErrors, readText } from "@/lib/forms";
import { HABIT_KINDS, MAX_DAYS_BACK, SUGGESTIONS, parseDays, validateHabitTitle } from "./config";

type ActionResult = { error?: string };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EXPIRED = "Data ini sudah tidak tersedia. Muat ulang halaman.";

function finish(error: { message: string } | null): ActionResult {
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}

/** Membuat kebiasaan baru, atau mengubah yang lama jika formulir memuat `id`. */
export async function saveHabit(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  const id = readText(formData, "id");
  const kind = readText(formData, "kind");
  const title = readText(formData, "title");
  const remindAt = readText(formData, "remind_at");
  const days = parseDays(formData.getAll("days").map(String));

  const invalid = collectErrors({
    title: validateHabitTitle(title),
    kind: isOption(HABIT_KINDS, kind) ? undefined : "Pilih jenis kebiasaan.",
    days: days?.length ? undefined : "Pilih minimal satu hari.",
    remind_at: !remindAt || /^([01]\d|2[0-3]):[0-5]\d$/.test(remindAt) ? undefined : "Isi jam yang benar.",
  });
  if (invalid) return invalid;
  if (id && !UUID.test(id)) return { status: "error", message: EXPIRED };

  const values = { kind, title: title.trim(), days, remind_at: remindAt || null };
  const supabase = await requireDatabase();
  if (id) {
    const { data, error } = await supabase.from("habits").update(values).eq("id", id).select("id");
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
    if (data.length === 0) return { status: "error", message: EXPIRED };
  } else {
    const { error } = await supabase.from("habits").insert(values);
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
  }
  revalidatePath("/", "layout");
  redirect("/missions/habits");
}

export async function addSuggestedHabit(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isOption(SUGGESTIONS, id)) return { error: EXPIRED };
  const { kind, title } = SUGGESTIONS[id];
  const supabase = await requireDatabase();
  const { error } = await supabase.from("habits").insert({ kind, title });
  return finish(error);
}

export async function setHabitDone(id: string, day: string, isDone: boolean): Promise<ActionResult> {
  const { preferences } = await requireAccount();
  if (!UUID.test(id) || !isDay(day)) return { error: EXPIRED };
  const today = getToday(preferences.timezone);
  if (day > today || day < addDays(today, -MAX_DAYS_BACK)) {
    return { error: getDatabaseErrorMessage({ message: "date_out_of_range" }) };
  }
  const supabase = await requireDatabase();
  if (isDone !== true) {
    const { error } = await supabase.from("habit_logs").delete().eq("habit_id", id).eq("day", day);
    return finish(error);
  }
  const { error } = await supabase.from("habit_logs").insert({ habit_id: id, day });
  // 23505 = sudah tercatat, misalnya karena tombol diketuk dua kali.
  return finish(error?.code === "23505" ? null : error);
}

export async function setHabitActive(id: string, isActive: boolean): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("habits")
    .update({ is_active: isActive === true })
    .eq("id", id);
  return finish(error);
}

export async function deleteHabit(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.from("habits").delete().eq("id", id);
  const result = finish(error);
  if (result.error) return result;
  redirect("/missions/habits");
}
