import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthConfig, sessionCookieOptions } from "@/lib/auth/config";

/**
 * Berjalan sebelum setiap halaman untuk memperbarui sesi yang hampir habis.
 * Ini BUKAN pengaman halaman. Halaman privat dilindungi oleh requireUser().
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const config = getAuthConfig();
  if (!config) return response;

  const supabase = createServerClient(config.url, config.key, {
    cookieOptions: sessionCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        // Mencegah CDN menyimpan respons yang berisi cookie sesi.
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  try {
    await supabase.auth.getClaims();
  } catch {
    // Layanan terganggu: teruskan saja, halaman akan menanganinya.
  }

  return response;
}

export const config = {
  // Lewati splash screen, berkas statis, dan rute yang mengurus sesinya sendiri.
  matcher: ["/((?!$|_next/static|_next/image|assets/|icon|apple-icon|sw\\.js|manifest\\.webmanifest|api/auth/|auth/confirm).*)"],
};
