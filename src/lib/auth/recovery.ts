import "server-only";
import { cookies } from "next/headers";
import { sessionCookieOptions } from "./config";

/**
 * Penanda bahwa pengguna baru saja membuka tautan reset yang valid.
 * Tanpa penanda ini, orang yang meminjam perangkat yang sedang login
 * tidak bisa mengganti kata sandi lewat /reset-password.
 */
const RECOVERY_COOKIE = "bhakti-reset";
const FIFTEEN_MINUTES = 60 * 15;

export async function startRecovery(userId: string) {
  (await cookies()).set(RECOVERY_COOKIE, userId, { ...sessionCookieOptions, maxAge: FIFTEEN_MINUTES });
}

export async function isRecovering(userId: string) {
  return (await cookies()).get(RECOVERY_COOKIE)?.value === userId;
}

export async function endRecovery() {
  (await cookies()).delete(RECOVERY_COOKIE);
}
