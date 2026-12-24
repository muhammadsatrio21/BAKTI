import "server-only";
import type { Initiative } from "@/features/missions/data";
import { requireDatabase } from "@/features/profile/account";
import type { AgeGroup, Avatar } from "@/features/profile/options";

export type Child = {
  child_id: string;
  child_name: string;
  avatar: Avatar;
  age_group: AgeGroup;
  completed_today: number;
  active_days: number;
};

export async function getMyChildren(): Promise<Child[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("list_my_children");
  if (error) throw new Error("Data keluarga gagal dimuat", { cause: error });
  return data as Child[];
}

/** Hanya catatan yang sengaja dibagikan. Aturan RLS di database menjaga hal yang sama. */
export async function getSharedInitiatives(children: Child[]): Promise<Initiative[]> {
  if (children.length === 0) return [];
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("initiative_logs")
    .select("id, user_id, title, category, note, happened_on, is_shared")
    .in(
      "user_id",
      children.map(({ child_id }) => child_id),
    )
    .eq("is_shared", true)
    .order("happened_on", { ascending: false })
    .limit(20);
  if (error) throw new Error("Catatan anak gagal dimuat", { cause: error });
  return data;
}

export type ChildPermissions = { allow_media: boolean; allow_ai: boolean };

/** Izin tambahan yang sudah dibuka wali untuk setiap anak. */
export async function getChildPermissions(children: Child[]): Promise<Map<string, ChildPermissions>> {
  if (children.length === 0) return new Map();
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("guardian_links")
    .select("child_id, allow_media, allow_ai")
    .in(
      "child_id",
      children.map(({ child_id }) => child_id),
    );
  if (error) throw new Error("Izin anak gagal dimuat", { cause: error });
  return new Map((data as (ChildPermissions & { child_id: string })[]).map((row) => [row.child_id, row]));
}

export async function getMyGuardianName(): Promise<string | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_my_guardian").maybeSingle<{ guardian_name: string }>();
  if (error) throw new Error("Data wali gagal dimuat", { cause: error });
  return data?.guardian_name ?? null;
}

export async function getGuardianCode() {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_guardian_code").maybeSingle<{ code: string; expires_at: string }>();
  if (error) throw new Error("Kode gagal dimuat", { cause: error });
  return data;
}
