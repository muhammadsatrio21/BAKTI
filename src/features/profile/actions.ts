"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { findCity } from "@/features/prayer/cities";
import { PRAYER_METHODS } from "@/features/prayer/times";
import type { FormState } from "@/lib/auth/actions";
import { getCommonErrorMessage } from "@/lib/auth/messages";
import { requireUser } from "@/lib/auth/session";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { collectErrors, readText } from "@/lib/forms";
import { requireDatabase } from "./account";
import {
  AVATARS,
  CONTENT_PREFERENCES,
  FAMILY_CONTEXTS,
  MODES,
  isOption,
  requireOption,
  validateAgeForMode,
  validateDisplayName,
} from "./options";

const SAVED: FormState = { status: "success", message: "Perubahan tersimpan." };

/** Onboarding langkah 1. Hanya mode dan kelompok usia, tanpa tanggal lahir. */
export async function saveIdentity(_previous: FormState, formData: FormData): Promise<FormState> {
  const mode = readText(formData, "mode");
  const ageGroup = readText(formData, "age_group");

  const invalid = collectErrors({
    mode: requireOption(MODES, "Pilih mode penggunaan.")(mode),
    age_group: validateAgeForMode(ageGroup, mode),
  });
  if (invalid) return invalid;

  const user = await requireUser();
  const supabase = await requireDatabase();
  const { error } = await supabase.from("profiles").insert({ user_id: user.id, mode, age_group: ageGroup });
  // 23505 = profil sudah ada, misalnya karena tombol tertekan dua kali.
  if (error && error.code !== "23505") return { status: "error", message: getDatabaseErrorMessage(error) };

  redirect("/onboarding");
}

/** Dipakai di onboarding langkah 2 dan di halaman pengaturan. */
export async function savePersonalization(_previous: FormState, formData: FormData): Promise<FormState> {
  const displayName = readText(formData, "display_name").trim();
  const avatar = readText(formData, "avatar");
  const content = readText(formData, "content");
  const familyContext = readText(formData, "family_context");
  const isOnboarding = readText(formData, "source") === "onboarding";

  const invalid = collectErrors({
    display_name: validateDisplayName(displayName),
    avatar: requireOption(AVATARS, "Pilih avatar.")(avatar),
    content: requireOption(CONTENT_PREFERENCES, "Pilih preferensi konten.")(content),
    family_context: requireOption(FAMILY_CONTEXTS, "Pilih salah satu.")(familyContext),
  });
  if (invalid) return invalid;

  const user = await requireUser();
  const supabase = await requireDatabase();

  const preferences = await supabase
    .from("user_preferences")
    .upsert({ user_id: user.id, content, family_context: familyContext });
  if (preferences.error) return { status: "error", message: getDatabaseErrorMessage(preferences.error) };

  // Konten universal tidak memerlukan pengaturan jadwal salat, jadi onboarding selesai di sini.
  const isFinished = isOnboarding && content === "universal";
  const profile = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      avatar,
      ...(isFinished && { onboarding_completed_at: new Date().toISOString() }),
    })
    .eq("user_id", user.id);
  if (profile.error) return { status: "error", message: getDatabaseErrorMessage(profile.error) };

  if (isOnboarding) redirect(isFinished ? "/onboarding/selesai" : "/onboarding");
  revalidatePath("/", "layout");
  return SAVED;
}

/** Dipakai di onboarding langkah 3 dan di halaman pengaturan. Kota boleh dikosongkan. */
export async function savePrayerSettings(_previous: FormState, formData: FormData): Promise<FormState> {
  const cityId = readText(formData, "city");
  const method = readText(formData, "prayer_method");
  const isOnboarding = readText(formData, "source") === "onboarding";
  const city = findCity(cityId);

  const invalid = collectErrors({
    city: cityId && !city ? "Pilih kota dari daftar." : undefined,
    prayer_method: isOption(PRAYER_METHODS, method) ? undefined : "Pilih metode perhitungan.",
  });
  if (invalid) return invalid;

  const user = await requireUser();
  const supabase = await requireDatabase();

  const preferences = await supabase
    .from("user_preferences")
    .update({ city: city?.id ?? null, prayer_method: method, ...(city && { timezone: city.timezone }) })
    .eq("user_id", user.id);
  if (preferences.error) return { status: "error", message: getDatabaseErrorMessage(preferences.error) };

  if (isOnboarding) {
    const { error } = await supabase
      .from("profiles")
      .update({ onboarding_completed_at: new Date().toISOString() })
      .eq("user_id", user.id);
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
    redirect("/onboarding/selesai");
  }

  revalidatePath("/", "layout");
  return SAVED;
}

/** Menghapus akun secara permanen, setelah kata sandi diperiksa ulang. */
export async function deleteAccount(_previous: FormState, formData: FormData): Promise<FormState> {
  const password = readText(formData, "delete_password");
  if (!password) return { status: "error", fieldErrors: { delete_password: "Isi kata sandi." } };

  const user = await requireUser();
  const supabase = await requireDatabase();

  const { error: passwordError } = await supabase.auth.signInWithPassword({ email: user.email ?? "", password });
  if (passwordError) {
    return passwordError.code === "invalid_credentials"
      ? { status: "error", fieldErrors: { delete_password: "Kata sandi belum cocok." } }
      : { status: "error", message: getCommonErrorMessage(passwordError) };
  }

  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { status: "error", message: "Akun belum terhapus. Coba lagi sebentar lagi." };

  // Membersihkan cookie sesi di perangkat ini.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?status=akun-dihapus");
}
