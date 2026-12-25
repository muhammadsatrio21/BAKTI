import { redirect } from "next/navigation";
import { getAuthConfig } from "@/lib/auth/config";

/**
 * Tujuan ketukan notifikasi "Ada bukti pembayaran baru": SQL Editor Supabase dengan perintah antrean yang sudah terisi.
 * Tidak membuka data apa pun, karena Supabase meminta masuk sebagai pengelola.
 */
export function GET() {
  const project = getAuthConfig()?.url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
  if (!project) redirect("/dashboard");
  const query = new URLSearchParams({ skip: "true", content: "select * from private.orders_to_review;" });
  redirect(`https://supabase.com/dashboard/project/${project}/sql/new?${query}`);
}
