"use server";

import { revalidatePath } from "next/cache";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { isTasbih, type Tasbih } from "./tasbih";

/** Dipanggil diam-diam selama menghitung. */
export async function saveTasbih(tasbih: Tasbih): Promise<{ error?: string }> {
  await requireAccount();
  if (!isTasbih(tasbih)) return { error: "Data ini tidak dikenali. Muat ulang halaman." };
  const { count, target, vibrate } = tasbih;
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("tasbih_counters")
    .upsert({ count, target, vibrate, updated_at: new Date().toISOString() });
  // Supaya tombol kembali di HP tidak menampilkan hitungan lama, lalu menimpanya.
  if (!error) revalidatePath("/worship/tasbih");
  return error ? { error: getDatabaseErrorMessage(error) } : {};
}
