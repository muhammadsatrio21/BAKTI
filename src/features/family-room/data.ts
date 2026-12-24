import "server-only";
import { cache } from "react";
import { requireDatabase } from "@/features/profile/account";
import type { Avatar } from "@/features/profile/options";
import type { ActivityKind, Relation } from "./config";

export type Member = {
  user_id: string;
  name: string;
  avatar: Avatar;
  relation: Relation;
  is_owner: boolean;
  is_me: boolean;
  is_my_child: boolean;
};

export type Activity = {
  id: string;
  created_by: string | null;
  kind: ActivityKind;
  title: string;
  note: string | null;
  day: string;
  /** Dari database berbentuk "18:30:00". Kosong berarti sepanjang hari. */
  at_time: string | null;
  done_at: string | null;
};

export type Goal = { id: string; created_by: string | null; title: string; target: number; progress: number };

export type Appreciation = { id: string; user_id: string; recipient_id: string; message: string; created_at: string };

const ACTIVITY_COLUMNS = "id, created_by, kind, title, note, day, at_time, done_at";

/** Setiap kueri dibatasi aturan RLS: hanya isi ruang keluarga pengguna yang sedang masuk. */
export const getFamily = cache(async (): Promise<{ id: string; name: string } | null> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("families").select("id, name").maybeSingle();
  if (error) throw new Error("Ruang Keluarga gagal dimuat", { cause: error });
  return data;
});

export const getMembers = cache(async (): Promise<Member[]> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_family_members");
  if (error) throw new Error("Anggota keluarga gagal dimuat", { cause: error });
  return data as Member[];
});

export async function getActivities(range: { from?: string; to?: string; limit?: number } = {}): Promise<Activity[]> {
  const supabase = await requireDatabase();
  let query = supabase.from("family_activities").select(ACTIVITY_COLUMNS);
  if (range.from) query = query.gte("day", range.from);
  if (range.to) query = query.lte("day", range.to);
  const { data, error } = await query
    .order("day")
    .order("at_time", { nullsFirst: true })
    .limit(range.limit ?? 300);
  if (error) throw new Error("Agenda keluarga gagal dimuat", { cause: error });
  return data as Activity[];
}

export async function getActivity(id: string): Promise<Activity | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("family_activities")
    .select(ACTIVITY_COLUMNS)
    .eq("id", id)
    .maybeSingle<Activity>();
  if (error) throw new Error("Agenda keluarga gagal dimuat", { cause: error });
  return data;
}

export async function getGoals(): Promise<Goal[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("family_goals")
    .select("id, created_by, title, target, progress")
    .order("created_at");
  if (error) throw new Error("Target keluarga gagal dimuat", { cause: error });
  return data;
}

export async function getAppreciations(limit = 10): Promise<Appreciation[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("family_appreciations")
    .select("id, user_id, recipient_id, message, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Apresiasi gagal dimuat", { cause: error });
  return data;
}

export async function getFamilyCode() {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_family_code").maybeSingle<{ code: string; expires_at: string }>();
  if (error) throw new Error("Kode undangan gagal dimuat", { cause: error });
  return data;
}
