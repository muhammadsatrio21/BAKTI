import "server-only";
import { requireDatabase } from "@/features/profile/account";
import type { Capsule } from "./config";

const COLUMNS = "id, recipient, title, opens_on, remind, status, locked_at, opened_at";

/** Aturan RLS membatasi setiap kueri pada kapsul milik pengguna yang sedang masuk. */
export async function getCapsules(): Promise<Capsule[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("time_capsules")
    .select(COLUMNS)
    .order("opens_on", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error("Kapsul gagal dimuat", { cause: error });
  return data as Capsule[];
}

export async function getCapsule(id: string): Promise<Capsule | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("time_capsules").select(COLUMNS).eq("id", id).maybeSingle<Capsule>();
  if (error) throw new Error("Kapsul gagal dimuat", { cause: error });
  return data;
}

/** Isi draf dan kapsul yang sudah dibuka, menurut id. Database menolak memberikan isi kapsul terkunci. */
export async function getCapsuleBodies(id?: string): Promise<Map<string, string>> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("read_capsules", { p_id: id ?? null });
  if (error) throw new Error("Isi kapsul gagal dimuat", { cause: error });
  return new Map((data as { id: string; body: string }[]).map(({ id: capsuleId, body }) => [capsuleId, body]));
}
