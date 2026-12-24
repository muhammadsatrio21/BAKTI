"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import type { FormState } from "@/lib/auth/actions";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { getToday, isDay } from "@/lib/dates";
import { collectErrors, readText } from "@/lib/forms";
import { JOURNAL_MAX, MOODS, PROMPTS, validateJournalBody } from "./config";

type ActionResult = { error?: string };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EXPIRED = "Jurnal ini sudah tidak tersedia. Muat ulang halaman.";

/** Menulis jurnal baru, atau mengubah yang lama jika formulir memuat `id`. */
export async function saveJournal(_previous: FormState, formData: FormData): Promise<FormState> {
  const { user, preferences } = await requireAccount();
  const id = readText(formData, "id");
  const day = readText(formData, "day");
  // Browser mengirim baris baru sebagai dua huruf, jadi disamakan dulu dengan hitungan di layar.
  const body = readText(formData, "body").replace(/\r\n/g, "\n");
  const prompt = readText(formData, "prompt");
  const mood = readText(formData, "mood");

  const invalid = collectErrors({
    day: isDay(day) && day <= getToday(preferences.timezone) ? undefined : "Pilih hari ini atau hari sebelumnya.",
    body: validateJournalBody(body),
  });
  if (invalid) return invalid;
  if (id && !UUID.test(id)) return { status: "error", message: EXPIRED };

  const values = {
    day,
    body: body.trim(),
    prompt: isOption(PROMPTS, prompt) ? prompt : null,
    mood: isOption(MOODS, mood) ? mood : null,
  };
  const supabase = await requireDatabase();
  if (id) {
    const { data, error } = await supabase
      .from("journals")
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("id");
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
    if (data.length === 0) return { status: "error", message: EXPIRED };
  } else {
    const { error } = await supabase.from("journals").insert(values);
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
    // Jurnalnya sudah aman. Jika draf gagal dihapus, pengguna hanya melihat tulisan lamanya sekali lagi.
    await supabase.from("journal_drafts").delete().eq("user_id", user.id);
  }
  revalidatePath("/", "layout");
  redirect("/journal?tersimpan=ya");
}

/** Menyimpan tulisan yang belum selesai. Tulisan kosong menghapus drafnya. */
export async function saveDraft(body: string): Promise<ActionResult> {
  const { user } = await requireAccount();
  if (typeof body !== "string" || body.length > JOURNAL_MAX) return { error: "Draf terlalu panjang." };
  const supabase = await requireDatabase();
  const { error } = body.trim()
    ? await supabase.from("journal_drafts").upsert({ body, updated_at: new Date().toISOString() })
    : await supabase.from("journal_drafts").delete().eq("user_id", user.id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  // Supaya draf terbaru yang tampil saat pengguna kembali ke halaman ini.
  revalidatePath("/journal/new");
  return {};
}

export async function deleteJournal(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!UUID.test(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.from("journals").delete().eq("id", id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  redirect("/journal");
}
