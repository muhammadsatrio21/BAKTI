"use server";

import { revalidatePath } from "next/cache";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { deleteFiles } from "@/lib/database/storage";
import { isUuid } from "@/lib/ids";
import { DEDICATIONS, detectImageType, METHODS, PROOF_MAX_BYTES, validateDedication, type OrderInput } from "./config";
import { PROOF_BUCKET } from "./storage";

type ActionResult = { error?: string };

const EXPIRED = "Pesanan ini sudah tidak tersedia. Muat ulang halaman.";
const UPLOAD_FAILED = getDatabaseErrorMessage({ message: "proof_upload" });

/** Membuat pesanan, atau mengubah pesanan yang belum dibayar. Harga dan totalnya dihitung database. */
export async function saveOrder(id: string, input: OrderInput): Promise<ActionResult & { isLocked?: boolean }> {
  await requireAccount();
  const { optionId, quantity, dedication, dedicationName, method } = input ?? {};
  if (!isUuid(id) || typeof optionId !== "string" || typeof dedicationName !== "string") return { error: EXPIRED };
  if (!isOption(DEDICATIONS, dedication) || !isOption(METHODS, method)) return { error: EXPIRED };
  if (!Number.isInteger(quantity)) return { error: getDatabaseErrorMessage({ message: "order_quantity" }) };
  const nameError = validateDedication(dedication, dedicationName);
  if (nameError) return { error: nameError };

  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("save_order", {
    p_id: id,
    p_option: optionId,
    p_quantity: quantity,
    p_dedication: dedication,
    p_dedication_name: dedication === "other" ? dedicationName : null,
    p_method: method,
  });
  if (error) return { error: getDatabaseErrorMessage(error), isLocked: error.message === "order_locked" };
  revalidatePath("/family", "layout");
  return {};
}

export async function cancelOrder(id: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(id)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("cancel_order", { p_id: id });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family", "layout");
  return {};
}

/** Membuang unggahan yang belum selesai. Bukti yang sudah dikirim tidak ikut terhapus. */
async function discardUnsent(column: "id" | "order_id", value: string) {
  const supabase = await requireDatabase();
  const { data } = await supabase.from("payment_proofs").select("id, path").eq(column, value).is("submitted_at", null);
  if (!data?.length) return;
  const paths = data.map(({ path }) => path as string);
  if (!(await deleteFiles(supabase, PROOF_BUCKET, paths))) return;
  await supabase
    .from("payment_proofs")
    .delete()
    .in(
      "id",
      data.map(({ id }) => id),
    );
}

/** Langkah pertama: hasilnya alamat unggah sekali pakai ke penyimpanan pribadi. */
export async function createProof(orderId: string, proofId: string, mime: string): Promise<ActionResult & { url?: string }> {
  await requireAccount();
  if (!isUuid(orderId) || !isUuid(proofId)) return { error: EXPIRED };
  if (mime !== "image/webp" && mime !== "image/jpeg") return { error: "Pilih gambar JPG, PNG, atau WebP." };
  await discardUnsent("order_id", orderId);
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("create_payment_proof", { p_id: proofId, p_order: orderId, p_mime: mime });
  if (error) return { error: getDatabaseErrorMessage(error) };
  const signed = await supabase.storage.from(PROOF_BUCKET).createSignedUploadUrl(data as string);
  if (signed.error) return { error: UPLOAD_FAILED };
  return { url: signed.data.signedUrl };
}

/** Langkah terakhir: server membuka berkas yang benar-benar sampai, lalu mengubah status menjadi sedang diverifikasi. */
export async function submitProof(proofId: string): Promise<ActionResult> {
  await requireAccount();
  if (!isUuid(proofId)) return { error: EXPIRED };
  const supabase = await requireDatabase();
  const proof = await supabase
    .from("payment_proofs")
    .select("path, mime")
    .eq("id", proofId)
    .is("submitted_at", null)
    .maybeSingle<{ path: string; mime: string }>();
  if (!proof.data) return { error: UPLOAD_FAILED };

  const file = await supabase.storage.from(PROOF_BUCKET).download(proof.data.path);
  if (!file.data) return { error: UPLOAD_FAILED };
  const type = detectImageType(new Uint8Array(await file.data.slice(0, 12).arrayBuffer()));
  if (file.data.size > PROOF_MAX_BYTES || type !== proof.data.mime) {
    await discardUnsent("id", proofId);
    return { error: "Berkas ini bukan gambar yang bisa dibaca. Pilih foto atau tangkapan layar lain." };
  }

  const { error } = await supabase.rpc("submit_payment_proof", { p_id: proofId });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family", "layout");
  return {};
}
