import "server-only";
import { requireDatabase } from "@/features/profile/account";
import type { Journal } from "./config";

const COLUMNS = "id, day, prompt, mood, body";
/** Database mengirim paling banyak 1000 baris sekali baca. */
const PAGE_SIZE = 1000;

export type JournalFilter = { search?: string; day?: string };

/** Setiap kueri dibatasi oleh aturan RLS: hanya baris milik pengguna yang sedang masuk. */
export async function getJournals({ search, day }: JournalFilter, limit: number): Promise<Journal[]> {
  const supabase = await requireDatabase();
  let query = supabase.from("journals").select(COLUMNS);
  if (search) query = query.ilike("body", `%${search}%`);
  if (day) query = query.eq("day", day);
  const { data, error } = await query
    .order("day", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("Jurnal gagal dimuat", { cause: error });
  return data as Journal[];
}

export async function getAllJournals(): Promise<Journal[]> {
  const supabase = await requireDatabase();
  const all: Journal[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("journals")
      .select(COLUMNS)
      .order("day", { ascending: false })
      .order("id")
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw new Error("Jurnal gagal dimuat", { cause: error });
    all.push(...(data as Journal[]));
    if (data.length < PAGE_SIZE) return all;
  }
}

export async function getJournal(id: string): Promise<Journal | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("journals").select(COLUMNS).eq("id", id).maybeSingle<Journal>();
  if (error) throw new Error("Jurnal gagal dimuat", { cause: error });
  return data;
}

/** Tanggal yang punya jurnal, untuk titik di kalender. */
export async function getJournalDays(from: string, to: string): Promise<string[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("journals").select("day").gte("day", from).lte("day", to);
  if (error) throw new Error("Jurnal gagal dimuat", { cause: error });
  return data.map(({ day }) => day as string);
}

export async function getDraft(): Promise<string> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("journal_drafts").select("body").maybeSingle<{ body: string }>();
  if (error) throw new Error("Draf gagal dimuat", { cause: error });
  return data?.body ?? "";
}
