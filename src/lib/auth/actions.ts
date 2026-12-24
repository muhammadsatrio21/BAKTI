"use server";

import { redirect } from "next/navigation";
import {
  normalizeEmail,
  normalizeName,
  validateCurrentPassword,
  validateEmail,
  validateName,
  validateNewPassword,
} from "@/lib/validations/auth";
import { collectErrors, readText } from "@/lib/forms";
import { getSiteUrl } from "./config";
import { LEGAL_VERSION, isLegalPublished } from "./legal";
import { getCommonErrorMessage } from "./messages";
import { endRecovery, isRecovering } from "./recovery";
import { HOME_PATH, getSession, requireUser } from "./session";
import { createSupabaseClient } from "./supabase";

/**
 * Server Actions: fungsi yang dipanggil formulir tetapi berjalan di server.
 * Kata sandi hanya diteruskan ke Supabase, tidak pernah disimpan atau dicatat.
 */

export type FormState = {
  status: "idle" | "error" | "success" | "demo";
  message?: string;
  /** Kesalahan per kolom, kuncinya sama dengan atribut `name` pada input. */
  fieldErrors?: Record<string, string>;
};

const DEMO_STATE: FormState = {
  status: "demo",
  message: "Isian sudah benar. Karena ini mode demo, tidak ada akun yang diproses dan datamu tidak disimpan.",
};

export async function login(_previous: FormState, formData: FormData): Promise<FormState> {
  const email = readText(formData, "email");
  const password = readText(formData, "password");

  const invalid = collectErrors({ email: validateEmail(email), password: validateCurrentPassword(password) });
  if (invalid) return invalid;

  const supabase = await createSupabaseClient();
  if (!supabase) return DEMO_STATE;

  const { error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password });

  if (error) {
    // Supabase baru mengirim kode ini setelah kata sandinya benar, jadi aman ditampilkan.
    if (error.code === "email_not_confirmed") {
      return { status: "error", message: "Emailmu belum diverifikasi. Buka tautan yang kami kirim ke emailmu." };
    }
    // Pesan umum: tidak memberi tahu apakah email terdaftar.
    if (error.code === "invalid_credentials" || error.code === "user_banned") {
      return { status: "error", message: "Email atau kata sandi belum cocok. Periksa lagi, ya." };
    }
    return { status: "error", message: getCommonErrorMessage(error) };
  }

  redirect(HOME_PATH);
}

export async function register(_previous: FormState, formData: FormData): Promise<FormState> {
  const name = readText(formData, "name");
  const email = readText(formData, "email");
  const password = readText(formData, "password");
  const hasConsent = formData.get("consent") === "on";

  const invalid = collectErrors({
    name: validateName(name),
    email: validateEmail(email),
    password: validateNewPassword(password),
    consent: hasConsent ? undefined : "Centang persetujuan untuk melanjutkan.",
  });
  if (invalid) return invalid;

  const supabase = await createSupabaseClient();
  if (!supabase) return DEMO_STATE;

  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(email),
    password,
    options: {
      data: {
        full_name: normalizeName(name),
        // Bukti versi dokumen yang disetujui. Kosong selama dokumennya masih draf.
        ...(isLegalPublished && { legal_version: LEGAL_VERSION }),
      },
      emailRedirectTo: `${getSiteUrl()}/auth/confirm`,
    },
  });

  if (error) return { status: "error", message: getCommonErrorMessage(error) };

  // Verifikasi email dimatikan di Supabase, jadi pengguna baru langsung masuk.
  if (data.session) redirect("/onboarding");

  // Hanya terpakai jika "Confirm email" dinyalakan lagi di Supabase.
  return {
    status: "success",
    message:
      "Buka email dari BHAKTI dan ketuk tautan verifikasinya. Belum ada? Periksa folder spam. Jika email ini pernah didaftarkan, silakan langsung masuk.",
  };
}

export async function requestPasswordReset(_previous: FormState, formData: FormData): Promise<FormState> {
  const email = readText(formData, "email");

  const invalid = collectErrors({ email: validateEmail(email) });
  if (invalid) return invalid;

  const supabase = await createSupabaseClient();
  if (!supabase) return DEMO_STATE;

  const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), {
    redirectTo: `${getSiteUrl()}/auth/confirm?alur=reset`,
  });
  if (error) return { status: "error", message: getCommonErrorMessage(error) };

  return {
    status: "success",
    message: "Jika email itu terdaftar, tautan reset sudah dikirim. Periksa juga folder spam.",
  };
}

export async function updatePassword(_previous: FormState, formData: FormData): Promise<FormState> {
  const password = readText(formData, "password");
  const confirmation = readText(formData, "confirmation");

  const invalid = collectErrors({
    password: validateNewPassword(password),
    confirmation: password === confirmation ? undefined : "Kata sandi belum sama.",
  });
  if (invalid) return invalid;

  const supabase = await createSupabaseClient();
  if (!supabase) return DEMO_STATE;

  const session = await getSession();
  if (session.status === "unavailable") {
    return { status: "error", message: "Layanan sedang bermasalah. Coba lagi sebentar lagi." };
  }
  if (session.status !== "signed-in" || !(await isRecovering(session.user.id))) {
    redirect("/forgot-password?status=tautan-tidak-valid");
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { status: "error", message: getCommonErrorMessage(error) };

  // Keluarkan semua perangkat, termasuk milik orang yang mungkin tahu sandi lama.
  await endRecovery();
  await supabase.auth.signOut({ scope: "global" });
  redirect("/login?status=sandi-diperbarui");
}

/** Ganti kata sandi dari Pengaturan. Kata sandi lama wajib, agar peminjam perangkat tidak bisa mengambil alih akun. */
export async function changePassword(_previous: FormState, formData: FormData): Promise<FormState> {
  const current = readText(formData, "current_password");
  const password = readText(formData, "new_password");

  const invalid = collectErrors({
    current_password: validateCurrentPassword(current),
    new_password: validateNewPassword(password),
    confirm_password: password === readText(formData, "confirm_password") ? undefined : "Kata sandi belum sama.",
  });
  if (invalid) return invalid;

  const user = await requireUser();
  const supabase = await createSupabaseClient();
  if (!supabase) return DEMO_STATE;

  const { error: currentError } = await supabase.auth.signInWithPassword({ email: user.email ?? "", password: current });
  if (currentError) {
    return currentError.code === "invalid_credentials"
      ? { status: "error", fieldErrors: { current_password: "Kata sandi saat ini belum cocok." } }
      : { status: "error", message: getCommonErrorMessage(currentError) };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { status: "error", message: getCommonErrorMessage(error) };

  // Perangkat ini tetap masuk, perangkat lain harus memakai kata sandi baru.
  const { error: signOutError } = await supabase.auth.signOut({ scope: "others" });
  return {
    status: "success",
    message: signOutError
      ? "Kata sandi baru tersimpan, tetapi perangkat lain mungkin masih masuk."
      : "Kata sandi baru tersimpan. Perangkat lain perlu masuk lagi.",
  };
}

/** Untuk pengguna yang masih masuk tetapi lupa kata sandinya. Hanya mengirim ke email akunnya sendiri. */
export async function sendMyResetLink(): Promise<FormState> {
  const user = await requireUser();
  const supabase = await createSupabaseClient();
  if (!supabase) return DEMO_STATE;

  const { error } = await supabase.auth.resetPasswordForEmail(user.email ?? "", {
    redirectTo: `${getSiteUrl()}/auth/confirm?alur=reset`,
  });
  if (error) return { status: "error", message: getCommonErrorMessage(error) };
  return { status: "success", message: `Tautan dikirim ke ${user.email}. Periksa juga folder spam.` };
}

export async function logout() {
  const supabase = await createSupabaseClient();
  // "local" = hanya perangkat ini.
  await supabase?.auth.signOut({ scope: "local" });
  redirect("/login");
}
