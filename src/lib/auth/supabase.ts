import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getAuthConfig, sessionCookieOptions } from "./config";

/** Membuat klien Supabase untuk satu permintaan. Mengembalikan `null` pada mode demo. */
export async function createSupabaseClient() {
  const config = getAuthConfig();
  if (!config) return null;

  const cookieStore = await cookies();

  return createServerClient(config.url, config.key, {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Halaman (Server Component) tidak boleh menulis cookie.
          // Aman diabaikan karena src/proxy.ts yang memperbarui sesi.
        }
      },
    },
  });
}

/**
 * Memeriksa kata sandi tanpa mengganti sesi yang sedang dipakai. Notifikasi HP terikat pada sesi itu,
 * jadi mengganti sesinya akan mematikan notifikasi tanpa pemberitahuan.
 */
export async function checkPassword(email: string, password: string) {
  const config = getAuthConfig();
  if (!config) return null;
  const client = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (!error) await client.auth.signOut({ scope: "local" });
  return error;
}
