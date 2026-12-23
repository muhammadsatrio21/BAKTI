import "server-only";
import { createServerClient } from "@supabase/ssr";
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
