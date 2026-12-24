import type { AgeGroup } from "../profile/options";

export const QUESTION_MAX = 1000;
/** Pesan lama yang ikut dikirim supaya jawabannya nyambung. */
export const HISTORY_MAX = 12;
export const ANSWER_MAX = 8000;

export type ChatMessage = { role: "user" | "assistant"; content: string };

/**
 * guided  = akun anak: hanya jawaban yang sudah ditulis BHAKTI, tanpa AI.
 * guardian = remaja yang walinya belum mengizinkan AI.
 * offline = layanan AI belum dihubungkan pengelola.
 * ready   = bisa bertanya kepada AI.
 */
export type CompanionMode = "guided" | "guardian" | "offline" | "ready";

export function getCompanionMode(
  ageGroup: AgeGroup,
  isAllowedByGuardian: boolean,
  isConfigured: boolean,
): CompanionMode {
  if (ageGroup === "under_13") return "guided";
  if (ageGroup === "teen" && !isAllowedByGuardian) return "guardian";
  return isConfigured ? "ready" : "offline";
}

/** Setiap baris jawaban server berisi satu kejadian ini dalam bentuk JSON. */
export type ChatEvent =
  | { type: "text"; text: string }
  | { type: "help"; kind: HelpKind }
  /** Mengganti jawaban yang tidak lolos pemeriksaan. */
  | { type: "blocked"; text: string }
  | { type: "done"; isSaved: boolean }
  | { type: "error"; message: string };

export type HelpKind = "self" | "violence";
export type ChatRequest = { conversationId: string; question: string; history: ChatMessage[] };

const isMessage = (value: unknown): value is ChatMessage => {
  const { role, content } = (value ?? {}) as Partial<ChatMessage>;
  return (role === "user" || role === "assistant") && typeof content === "string" && content.trim().length > 0;
};

/** Membaca permintaan dari browser. Riwayat dipotong, dan selalu dimulai dari pertanyaan pengguna. */
export function parseChatRequest(body: unknown): Omit<ChatRequest, "conversationId"> | null {
  const { question, history } = (body ?? {}) as Partial<ChatRequest>;
  if (typeof question !== "string" || !Array.isArray(history)) return null;
  const text = question.trim();
  if (!text || text.length > QUESTION_MAX) return null;
  if (!history.every(isMessage)) return null;
  const recent = history
    .slice(-HISTORY_MAX)
    .map(({ role, content }) => ({ role, content: content.slice(0, role === "user" ? QUESTION_MAX : ANSWER_MAX) }));
  const first = recent.findIndex(({ role }) => role === "user");
  const kept = first < 0 ? [] : recent.slice(first);
  // Tanya dan jawab harus bergantian dan berakhir dengan jawaban, supaya pertanyaan baru menyusul dengan benar.
  const isAlternating = kept.every(({ role }, index) => role === (index % 2 === 0 ? "user" : "assistant"));
  return { question: text, history: isAlternating && kept.length % 2 === 0 ? kept : [] };
}
