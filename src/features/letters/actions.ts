"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { readText } from "@/lib/forms";
import { isUuid } from "@/lib/ids";
import { getDefaultRecipient, RECIPIENTS, TEMPLATES, validateLetter, type Recipient } from "./config";
import { parseContent, toPlainText, type LetterContent } from "./content";

type ActionResult = { error?: string };
const EXPIRED = "Surat ini sudah tidak tersedia. Muat ulang halaman.";

/** Membuka surat baru. Suratnya baru tersimpan setelah ada yang ditulis. */
export async function startLetter(formData: FormData) {
  const { profile } = await requireAccount();
  const recipient = readText(formData, "recipient");
  const template = readText(formData, "template");
  const query = new URLSearchParams({
    untuk: isOption(RECIPIENTS, recipient) ? recipient : getDefaultRecipient(profile.age_group),
    template: isOption(TEMPLATES, template) ? template : "kosong",
  });
  redirect(`/family/letters/${crypto.randomUUID()}?${query}`);
}

export type LetterInput = { recipient: Recipient; title: string; content: LetterContent };

/** Dipakai simpan otomatis dan tombol simpan. Status surat tidak berubah di sini. */
export async function saveLetter(id: string, input: LetterInput): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id) || !isOption(RECIPIENTS, input.recipient) || typeof input.title !== "string")
    return { error: EXPIRED };
  const content = parseContent(input.content);
  const title = input.title.trim();
  const invalid = validateLetter(title, content);
  if (invalid) return { error: invalid };

  const values = { recipient: input.recipient, title, content, body: toPlainText(content) };
  const supabase = await requireDatabase();
  const updated = await supabase
    .from("parent_letters")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id");
  if (updated.error) return { error: getDatabaseErrorMessage(updated.error) };
  if (updated.data.length === 0) {
    const { error } = await supabase.from("parent_letters").insert({ id, ...values });
    if (error) return { error: getDatabaseErrorMessage(error) };
  }
  revalidatePath("/family/letters", "layout");
  return {};
}

/** Memindahkan surat dari Draf ke Tersimpan. */
export async function finishLetter(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("parent_letters").update({ status: "saved" }).eq("id", id).select("id");
  if (error) return { error: getDatabaseErrorMessage(error) };
  if (data.length === 0) return { error: EXPIRED };
  revalidatePath("/family/letters", "layout");
  return {};
}

export async function deleteLetter(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.from("parent_letters").delete().eq("id", id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family/letters", "layout");
  redirect("/family/letters");
}
