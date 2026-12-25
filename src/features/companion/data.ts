import "server-only";
import { requireDatabase } from "@/features/profile/account";
import type { ChatMessage } from "./config";

export type Conversation = { id: string; title: string; updated_at: string };
export type CompanionSettings = { save_history: boolean };

/** `null` berarti pengguna belum menyetujui penjelasan penggunaan AI. */
export async function getCompanionSettings(): Promise<CompanionSettings | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.from("ai_settings").select("save_history").maybeSingle<CompanionSettings>();
  if (error) throw new Error("Pilihan AI gagal dimuat", { cause: error });
  return data;
}

export async function getConversations(): Promise<Conversation[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("ai_conversations")
    .select("id, title, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("Percakapan gagal dimuat", { cause: error });
  return data;
}

export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("ai_messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("id");
  if (error) throw new Error("Percakapan gagal dimuat", { cause: error });
  return data as ChatMessage[];
}

/** Izin wali untuk akun remaja. */
export async function isAllowedByGuardian(userId: string): Promise<boolean> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("guardian_links")
    .select("allow_ai")
    .eq("child_id", userId)
    .maybeSingle<{ allow_ai: boolean }>();
  if (error) throw new Error("Izin AI gagal dimuat", { cause: error });
  return data?.allow_ai ?? false;
}
