import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/** Pilihan pengelola: Claude Haiku 5.5. Bisa diganti lewat environment variable tanpa mengubah kode. */
export const COMPANION_MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";
/** Batas ini juga memuat proses berpikir model, jadi lebih longgar dari panjang jawaban yang diminta. */
export const MAX_TOKENS = 4000;
export const TIMEOUT_MS = 45_000;

export const isCompanionConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** Kunci API hanya dibaca di server. */
export const createCompanionClient = () => new Anthropic({ maxRetries: 1, timeout: TIMEOUT_MS });

export function getServiceErrorMessage(error: unknown): string {
  if (error instanceof Anthropic.APIConnectionTimeoutError) return "Jawabannya terlalu lama. Coba lagi, ya.";
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return "Sahabat Bhakti AI belum terhubung dengan benar. Pengelola perlu memeriksa pengaturannya.";
  }
  if (error instanceof Anthropic.RateLimitError || (error instanceof Anthropic.APIError && error.status === 529)) {
    return "Sahabat Bhakti AI sedang ramai. Coba lagi beberapa menit lagi.";
  }
  return "Jawabannya belum bisa diambil. Coba lagi, ya.";
}
