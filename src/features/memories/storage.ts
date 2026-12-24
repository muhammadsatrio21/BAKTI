import "server-only";
import type { requireDatabase } from "@/features/profile/account";

type Database = Awaited<ReturnType<typeof requireDatabase>>;

export const MEMORY_BUCKET = "kenangan";
/** Alamat berkas berhenti berlaku setelah satu jam. */
export const URL_SECONDS = 60 * 60;
/** Storage menghapus paling banyak 1000 berkas sekali jalan. */
const BATCH = 1000;

/** Mengembalikan `false` jika ada berkas yang belum terhapus. */
export async function deleteMemoryFiles(supabase: Database, paths: string[]): Promise<boolean> {
  for (let from = 0; from < paths.length; from += BATCH) {
    const { error } = await supabase.storage.from(MEMORY_BUCKET).remove(paths.slice(from, from + BATCH));
    if (error) return false;
  }
  return true;
}

/** Dipakai sebelum akun dihapus. */
export async function deleteAllMemoryFiles(supabase: Database): Promise<boolean> {
  let after = "";
  for (;;) {
    const { data, error } = await supabase.rpc("list_my_memory_files", { p_after: after });
    if (error) return false;
    const paths = (data as { path: string }[]).map(({ path }) => path);
    if (!(await deleteMemoryFiles(supabase, paths))) return false;
    if (paths.length < BATCH) return true;
    after = paths[paths.length - 1];
  }
}
