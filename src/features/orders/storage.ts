import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { deleteAllFiles } from "@/lib/database/storage";

export const PROOF_BUCKET = "bukti-pembayaran";

/** Dipakai sebelum akun dihapus. */
export const deleteAllProofFiles = (supabase: SupabaseClient) =>
  deleteAllFiles(supabase, PROOF_BUCKET, "list_my_payment_files");
