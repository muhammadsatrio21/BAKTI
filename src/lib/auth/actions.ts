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
import { getSiteUrl } from "./config";
import { getCommonErrorMessage } from "./messages";
import { endRecovery, isRecovering } from "./recovery";
import { getHomePath, getSession } from "./session";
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

const readText = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

/** Mengumpulkan kesalahan kolom. Mengembalikan `null` jika semuanya valid. */
function collectErrors(errors: Record<string, string | undefined>): FormState | null {
  const found = Object.entries(errors).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return found.length ? { status: "error", fieldErrors: Object.fromEntries(found) } : null;
}

export async function login(_previous: FormState, formData: FormData): Promise<FormState> {
  const email = readText(formData, "email");
  const password = readText(formData, "password");

  const invalid = collectErrors({ email: validateEmail(email), password: validateCurrentPassword(password) });
  if (invalid) return invalid;

  const supabase = await createSupabaseClient();
  if (!supabase) return DEMO_STATE;

  const { data, error } = await supabase.auth.signInWithPassword({ email: normalizeEmail(email), password });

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

  redirect(getHomePath(data.user));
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
      data: { full_name: normalizeName(name) },
      emailRedirectTo: `${getSiteUrl()}/auth/confirm`,
    },
  });

  // Email yang sudah terdaftar mendapat jawaban yang sama seperti pendaftaran baru.
  if (error && error.code !== "user_already_exists") {
    return { status: "error", message: getCommonErrorMessage(error) };
  }

  // Sesi langsung ada hanya jika verifikasi email dimatikan di Supabase.
  if (data.session) redirect("/onboarding");

  return {
    status: "success",
    message:
      "Buka email dari BAKTI dan ketuk tautan verifikasinya. Belum ada? Periksa folder spam. Jika email ini pernah didaftarkan, silakan langsung masuk.",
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

export async function logout() {
  const supabase = await createSupabaseClient();
  // "local" = hanya perangkat ini.
  await supabase?.auth.signOut({ scope: "local" });
  redirect("/login");
}
