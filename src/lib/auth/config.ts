import "server-only";

/**
 * Konfigurasi Supabase dari environment variable.
 * Sengaja TANPA awalan NEXT_PUBLIC_ karena hanya server yang membutuhkannya.
 */
export function getAuthConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

/** `false` berarti aplikasi berjalan dalam mode demo tanpa backend. */
export const isAuthConfigured = () => getAuthConfig() !== null;

/** Alamat aplikasi, dipakai untuk membuat tautan di dalam email. */
export function getSiteUrl() {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Pengaturan cookie sesi. httpOnly membuat JavaScript di browser tidak bisa
 * membaca sesi, sehingga lebih sulit dicuri.
 */
export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: getSiteUrl().startsWith("https://"),
  path: "/",
} as const;
