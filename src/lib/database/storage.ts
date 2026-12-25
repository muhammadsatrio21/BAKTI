import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Alamat berkas pribadi berhenti berlaku setelah satu jam. */
export const URL_SECONDS = 60 * 60;
/** Storage menghapus paling banyak 1000 berkas sekali jalan. */
const BATCH = 1000;

/** Mengembalikan `false` jika ada berkas yang belum terhapus. */
export async function deleteFiles(supabase: SupabaseClient, bucket: string, paths: string[]): Promise<boolean> {
  for (let from = 0; from < paths.length; from += BATCH) {
    const { error } = await supabase.storage.from(bucket).remove(paths.slice(from, from + BATCH));
    if (error) return false;
  }
  return true;
}

/** Dipakai sebelum akun dihapus. `listFunction` adalah fungsi database yang memberi lokasi berkas per 1000 baris. */
export async function deleteAllFiles(supabase: SupabaseClient, bucket: string, listFunction: string): Promise<boolean> {
  let after = "";
  for (;;) {
    const { data, error } = await supabase.rpc(listFunction, { p_after: after });
    if (error) return false;
    const paths = (data as { path: string }[]).map(({ path }) => path);
    if (!(await deleteFiles(supabase, bucket, paths))) return false;
    if (paths.length < BATCH) return true;
    after = paths[paths.length - 1];
  }
}
