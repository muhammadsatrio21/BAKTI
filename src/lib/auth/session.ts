import "server-only";
import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createSupabaseClient } from "./supabase";

export type SessionResult =
  | { status: "signed-out" }
  | { status: "signed-in"; user: User }
  /** Server autentikasi tidak bisa dihubungi, jadi status login belum diketahui. */
  | { status: "unavailable" };

/** Memeriksa sesi langsung ke server autentikasi, bukan sekadar membaca cookie. */
export async function getSession(): Promise<SessionResult> {
  const supabase = await createSupabaseClient();
  if (!supabase) return { status: "signed-out" };

  try {
    const { data, error } = await supabase.auth.getUser();
    if (data.user) return { status: "signed-in", user: data.user };

    // Kode 5xx, 429, atau tanpa status = gangguan layanan, bukan sesi yang salah.
    const isOutage =
      error?.name === "AuthRetryableFetchError" || (error?.status !== undefined && (error.status >= 500 || error.status === 429));
    return { status: isOutage ? "unavailable" : "signed-out" };
  } catch {
    return { status: "unavailable" };
  }
}

/**
 * Status onboarding dibaca dari app_metadata, yang hanya bisa diubah oleh server.
 * Pengguna tidak dapat mengubahnya sendiri untuk melewati onboarding.
 */
export const hasCompletedOnboarding = (user: User) => user.app_metadata.onboarding_completed === true;

export const getHomePath = (user: User) => (hasCompletedOnboarding(user) ? "/dashboard" : "/onboarding");

/** Pasang di setiap halaman yang wajib login. */
export async function requireUser(): Promise<User> {
  const session = await getSession();
  if (session.status === "signed-in") return session.user;
  // Splash screen menampilkan pesan gangguan beserta tombol coba lagi.
  redirect(session.status === "unavailable" ? "/" : "/login");
}

/** Pasang di halaman login dan register. */
export async function redirectIfSignedIn() {
  const session = await getSession();
  if (session.status === "signed-in") redirect(getHomePath(session.user));
}
