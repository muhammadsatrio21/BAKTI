import "server-only";
import { requireDatabase } from "@/features/profile/account";
import type { Activity } from "./activity";

export async function getActivity(from: string): Promise<Activity[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_activity", { p_from: from });
  if (error) throw new Error("Statistik gagal dimuat", { cause: error });
  return data as Activity[];
}
