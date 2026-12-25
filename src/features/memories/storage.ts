import "server-only";
import type { requireDatabase } from "@/features/profile/account";
import { deleteAllFiles, deleteFiles } from "@/lib/database/storage";

type Database = Awaited<ReturnType<typeof requireDatabase>>;

export { URL_SECONDS } from "@/lib/database/storage";
export const MEMORY_BUCKET = "kenangan";

/** Mengembalikan `false` jika ada berkas yang belum terhapus. */
export const deleteMemoryFiles = (supabase: Database, paths: string[]) => deleteFiles(supabase, MEMORY_BUCKET, paths);

/** Dipakai sebelum akun dihapus. */
export const deleteAllMemoryFiles = (supabase: Database) =>
  deleteAllFiles(supabase, MEMORY_BUCKET, "list_my_memory_files");
