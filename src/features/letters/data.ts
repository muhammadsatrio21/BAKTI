import "server-only";
import { requireDatabase } from "@/features/profile/account";
import type { Letter, LetterStatus, LetterSummary } from "./config";
import { parseContent } from "./content";

const SUMMARY = "id, recipient, title, status, updated_at";

/** Aturan RLS membatasi setiap kueri pada surat milik pengguna yang sedang masuk. */
export async function getLetters(status: LetterStatus, search = ""): Promise<LetterSummary[]> {
  const supabase = await requireDatabase();
  let query = supabase.from("parent_letters").select(SUMMARY).eq("status", status);
  if (search) query = query.ilike("search_text", `%${search}%`);
  const { data, error } = await query.order("updated_at", { ascending: false });
  if (error) throw new Error("Surat gagal dimuat", { cause: error });
  return data as LetterSummary[];
}

export async function getLetter(id: string): Promise<Letter | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("parent_letters")
    .select(`${SUMMARY}, content, body`)
    .eq("id", id)
    .maybeSingle<Letter>();
  if (error) throw new Error("Surat gagal dimuat", { cause: error });
  return data && { ...data, content: parseContent(data.content) };
}

export async function getAllLetters(): Promise<Letter[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("parent_letters")
    .select(`${SUMMARY}, content, body`)
    .order("updated_at", { ascending: false });
  if (error) throw new Error("Surat gagal dimuat", { cause: error });
  return (data as Letter[]).map((letter) => ({ ...letter, content: parseContent(letter.content) }));
}
