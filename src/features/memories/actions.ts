"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { getToday } from "@/lib/dates";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { isUuid } from "@/lib/ids";
import {
  AUDIO_MAX_MS,
  AUDIO_TYPES,
  IMAGE_TYPES,
  MEMORY_CATEGORIES,
  MEMORY_KINDS,
  PEAK_COUNT,
  validateDetails,
  type DetailErrors,
  type MemoryDetails,
  type MemoryFile,
  type MemoryKind,
  type NewFile,
} from "./config";
import { deleteMemoryFiles, MEMORY_BUCKET } from "./storage";

type ActionResult = { error?: string; fieldErrors?: DetailErrors };
export type Upload = { role: MemoryFile["role"]; url: string };

const EXPIRED = "Kenangan ini sudah tidak tersedia. Muat ulang halaman.";
/** Alamat unggah berlaku dua jam. Setelah itu unggahan yang terputus boleh dibersihkan. */
const UPLOAD_HOURS = 2;

const isSize = (value: unknown) => Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 10000;

/** Memeriksa keterangan berkas dari browser, lalu mengambil hanya bagian yang dikenal. */
function readFiles(kind: MemoryKind, files: unknown): NewFile[] | null {
  if (!Array.isArray(files)) return null;
  const read: NewFile[] = [];
  for (const file of files as Partial<NewFile>[]) {
    if (!file || (file.role !== "utama" && file.role !== "kecil") || typeof file.mime !== "string") return null;
    const base = { role: file.role, mime: file.mime, width: null, height: null, duration_ms: null, peaks: null };
    if (kind === "foto") {
      if (!IMAGE_TYPES.includes(file.mime) || !isSize(file.width) || !isSize(file.height)) return null;
      read.push({ ...base, width: Number(file.width), height: Number(file.height) });
    } else {
      const { duration_ms: duration, peaks } = file;
      if (!Object.values(AUDIO_TYPES).includes(file.mime)) return null;
      if (!Number.isInteger(duration) || Number(duration) < 1 || Number(duration) > AUDIO_MAX_MS) return null;
      if (!Array.isArray(peaks) || peaks.length > PEAK_COUNT) return null;
      if (peaks.some((peak) => !Number.isInteger(peak) || peak < 0 || peak > 100)) return null;
      read.push({ ...base, duration_ms: Number(duration), peaks });
    }
  }
  return read;
}

function readDetails(input: MemoryDetails): MemoryDetails | null {
  const { category, title, body, happened_on } = input ?? {};
  if (typeof category !== "string" || !isOption(MEMORY_CATEGORIES, category)) return null;
  if ([title, body, happened_on].some((value) => typeof value !== "string")) return null;
  return { category, title: title.trim(), body: body.trim(), happened_on };
}

/** Menghapus berkas lebih dulu, baru catatannya. Jika berkas gagal dihapus, catatannya tetap ada. */
async function removeMemories(ids: string[]): Promise<boolean> {
  if (ids.length === 0) return true;
  const supabase = await requireDatabase();
  const files = await supabase.from("memory_attachments").select("path").in("entry_id", ids);
  if (files.error) return false;
  const paths = files.data.map(({ path }) => path as string);
  if (!(await deleteMemoryFiles(supabase, paths))) return false;
  const { error } = await supabase.from("memory_entries").delete().in("id", ids);
  return !error;
}

async function cleanUnfinished() {
  const supabase = await requireDatabase();
  const before = new Date(Date.now() - UPLOAD_HOURS * 3_600_000).toISOString();
  const { data } = await supabase.from("memory_entries").select("id").eq("is_ready", false).lt("created_at", before);
  if (data) await removeMemories(data.map(({ id }) => id as string));
}

type NewMemory = { kind: MemoryKind; details: MemoryDetails; hasConsent: boolean; files: NewFile[] };

/**
 * Langkah pertama menyimpan kenangan. Untuk foto dan suara, hasilnya alamat unggah sekali pakai,
 * jadi berkasnya langsung menuju penyimpanan pribadi tanpa melewati server aplikasi.
 */
export async function createMemory(id: string, input: NewMemory): Promise<ActionResult & { uploads?: Upload[] }> {
  const { preferences } = await requireAccount();
  const details = readDetails(input?.details);
  if (!isUuid(id) || !details || typeof input.kind !== "string" || !isOption(MEMORY_KINDS, input.kind)) {
    return { error: EXPIRED };
  }
  const fieldErrors = validateDetails(details, input.kind, getToday(preferences.timezone));
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
  const files = readFiles(input.kind, input.files);
  if (!files) return { error: getDatabaseErrorMessage({ message: "memory_files" }) };

  await cleanUnfinished();
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("create_memory", {
    p_id: id,
    p_kind: input.kind,
    p_category: details.category,
    p_title: details.title,
    p_body: details.body,
    p_happened_on: details.happened_on,
    p_has_consent: input.hasConsent === true,
    p_files: files,
  });
  if (error) return { error: getDatabaseErrorMessage(error) };

  const uploads: Upload[] = [];
  for (const { role, path } of data as Pick<MemoryFile, "role" | "path">[]) {
    const signed = await supabase.storage.from(MEMORY_BUCKET).createSignedUploadUrl(path);
    if (signed.error) {
      await removeMemories([id]);
      return { error: getDatabaseErrorMessage({ message: "memory_upload" }) };
    }
    uploads.push({ role, url: signed.data.signedUrl });
  }
  if (uploads.length === 0) revalidatePath("/family/memories", "layout");
  return { uploads };
}

/** Langkah terakhir: server memeriksa berkas yang benar-benar sampai. Jika gagal, sisanya dibersihkan. */
export async function finishMemory(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("finish_memory", { p_id: id });
  if (error) {
    await discardMemory(id);
    return { error: getDatabaseErrorMessage(error) };
  }
  revalidatePath("/family/memories", "layout");
  return {};
}

/** Membersihkan unggahan yang gagal. Kenangan yang sudah tersimpan tidak ikut terhapus. */
export async function discardMemory(id: string): Promise<void> {
  await requireAccount();
  if (!isUuid(id)) return;
  const supabase = await requireDatabase();
  const { data } = await supabase.from("memory_entries").select("id").eq("id", id).eq("is_ready", false);
  if (data?.length) await removeMemories([id]);
}

export async function updateMemory(id: string, input: MemoryDetails): Promise<ActionResult> {
  const { preferences } = await requireAccount();
  const details = readDetails(input);
  if (!isUuid(id) || !details) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const current = await supabase.from("memory_entries").select("kind").eq("id", id).maybeSingle<{ kind: MemoryKind }>();
  if (!current.data) return { error: EXPIRED };
  const fieldErrors = validateDetails(details, current.data.kind, getToday(preferences.timezone));
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const { error } = await supabase
    .from("memory_entries")
    .update({ ...details, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family/memories", "layout");
  return {};
}

export async function setFavorite(id: string, isFavorite: boolean): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("memory_entries")
    .update({ is_favorite: isFavorite === true })
    .eq("id", id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family/memories", "layout");
  return {};
}

export async function deleteMemory(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  if (!(await removeMemories([id]))) return { error: "Kenangan belum terhapus. Coba lagi sebentar lagi." };
  revalidatePath("/family/memories", "layout");
  redirect("/family/memories");
}
