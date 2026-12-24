import "server-only";
import type { Category } from "@/features/missions/config";
import { requireDatabase } from "@/features/profile/account";

export const CHALLENGE_LENGTH = 30;

export type ChallengeDay = {
  day_no: number;
  done_on: string | null;
  mission: { title: string; description: string; benefit: string; category: Category; minutes: number };
};

export type Challenge = { isCompleted: boolean; days: ChallengeDay[] };

type Row = {
  completed_at: string | null;
  challenge_days: (Omit<ChallengeDay, "mission"> & { mission_templates: ChallengeDay["mission"] })[];
};

/** Tantangan yang sedang berjalan, atau yang terakhir selesai. `null` jika belum pernah mulai. */
export async function getChallenge(): Promise<Challenge | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("challenge_runs")
    .select("completed_at, challenge_days (day_no, done_on, mission_templates (title, description, benefit, category, minutes))")
    .order("completed_at", { ascending: false, nullsFirst: true })
    .order("day_no", { referencedTable: "challenge_days" })
    .limit(1)
    .maybeSingle<Row>();
  if (error) throw new Error("Tantangan gagal dimuat", { cause: error });
  if (!data) return null;
  return {
    isCompleted: data.completed_at !== null,
    days: data.challenge_days.map(({ mission_templates, ...day }) => ({ ...day, mission: mission_templates })),
  };
}
