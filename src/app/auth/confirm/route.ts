import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { getHomePath } from "@/lib/auth/session";
import { startRecovery } from "@/lib/auth/recovery";
import { createSupabaseClient } from "@/lib/auth/supabase";

/**
 * Tujuan tautan di email verifikasi dan reset kata sandi.
 * Mendukung dua format tautan Supabase:
 * - ?token_hash=...&type=...  template khusus, bisa dibuka di perangkat lain (disarankan)
 * - ?code=...                 template bawaan, harus dibuka di browser yang sama
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const code = params.get("code");

  const isReset = type === "recovery" || params.get("alur") === "reset";
  const failurePath = isReset ? "/forgot-password?status=tautan-tidak-valid" : "/login?status=verifikasi-gagal";

  const supabase = await createSupabaseClient();
  if (!supabase) redirect("/login");

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error || !data.user) redirect(failurePath);
    if (type !== "recovery") redirect(getHomePath(data.user));
    await startRecovery(data.user.id);
    redirect("/reset-password");
  }

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.user) redirect(failurePath);
    // Jenis tautan dipastikan oleh Supabase, bukan dari alamat yang bisa diubah.
    const { redirectType } = data as { redirectType?: string | null };
    if (redirectType !== "recovery") redirect(getHomePath(data.user));
    await startRecovery(data.user.id);
    redirect("/reset-password");
  }

  redirect(failurePath);
}
