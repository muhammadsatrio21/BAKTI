"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteAllMemoryFiles } from "@/features/memories/storage";
import { deleteAllProofFiles } from "@/features/orders/storage";
import { isTileFor, MAX_TILES, MIN_TILES } from "@/features/personalization/config";
import { TILES } from "@/features/personalization/tiles";
import { findCity } from "@/features/prayer/cities";
import { PRAYER_METHODS } from "@/features/prayer/times";
import { updateRamadanTimes } from "@/features/ramadan/reminders";
import type { FormState } from "@/lib/auth/actions";
import { getCommonErrorMessage } from "@/lib/auth/messages";
import { requireUser } from "@/lib/auth/session";
import { checkPassword } from "@/lib/auth/supabase";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { collectErrors, readText } from "@/lib/forms";
import { getAccount, requireAccount, requireDatabase } from "./account";
import {
  AGE_GROUPS,
  AVATARS,
  CONTENT_PREFERENCES,
  FAMILY_CONTEXTS,
  GOALS,
  MODES,
  MOTIONS,
  TEXT_SIZES,
  getDefaultMode,
  isGrownUp,
  isModeForAge,
  isOption,
  requireOption,
  validateDisplayName,
  type Goal,
} from "./options";

const SAVED: FormState = { status: "success", message: "Perubahan tersimpan." };

const validateAgeGroup = requireOption(AGE_GROUPS, "Pilih kelompok usiamu.");

/** Onboarding langkah 1. Hanya kelompok usia, tanpa tanggal lahir. */
export async function saveAgeGroup(_previous: FormState, formData: FormData): Promise<FormState> {
  const ageGroup = readText(formData, "age_group");
  if (!isOption(AGE_GROUPS, ageGroup)) {
    return { status: "error", fieldErrors: { age_group: validateAgeGroup(ageGroup) ?? "" } };
  }

  const user = await requireUser();
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("profiles")
    .insert({ user_id: user.id, mode: getDefaultMode(ageGroup), age_group: ageGroup });
  // 23505 = profil sudah ada, misalnya karena tombol tertekan dua kali.
  if (error && error.code !== "23505") return { status: "error", message: getDatabaseErrorMessage(error) };

  revalidatePath("/", "layout");
  redirect("/onboarding");
}

/** Mengganti kelompok usia di Pengaturan. Aturannya dijaga oleh set_my_age_group() di database. */
export async function changeAgeGroup(_previous: FormState, formData: FormData): Promise<FormState> {
  const ageGroup = readText(formData, "age_group");
  if (!isOption(AGE_GROUPS, ageGroup)) {
    return { status: "error", fieldErrors: { age_group: validateAgeGroup(ageGroup) ?? "" } };
  }
  const { profile } = await requireAccount();
  // Akun dewasa yang pindah ke usia anak langsung terkunci, jadi pengguna harus menyetujuinya dulu.
  if (isGrownUp(profile.age_group) && !isGrownUp(ageGroup) && formData.get("understands_lock") !== "on") {
    return { status: "error", fieldErrors: { understands_lock: "Centang untuk melanjutkan." } };
  }

  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("set_my_age_group", { p_age_group: ageGroup });
  if (error) return { status: "error", message: getDatabaseErrorMessage(error) };

  revalidatePath("/", "layout");
  if (!isGrownUp(ageGroup)) redirect("/onboarding");
  return { status: "success", message: "Kelompok usia diganti. Riwayat dan XP kamu tetap ada." };
}

/** Menandai onboarding selesai, kecuali masih ada jadwal salat yang perlu diatur. */
async function finishPreferences(supabase: SupabaseClient, userId: string, content: string): Promise<FormState | null> {
  if (content !== "universal") return null;
  const { error } = await supabase
    .from("profiles")
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq("user_id", userId);
  return error ? { status: "error", message: getDatabaseErrorMessage(error) } : null;
}

/** Peran dan tujuan. Keduanya opsional, di onboarding langkah 3 dan di Pengaturan. */
export async function savePreferences(_previous: FormState, formData: FormData): Promise<FormState> {
  const { user, profile, preferences } = await getAccount();
  if (!profile || !preferences) redirect("/onboarding");
  const isOnboarding = readText(formData, "source") === "onboarding";
  const isSkipped = formData.has("skip");
  const mode = readText(formData, "mode");
  const goals = formData
    .getAll("goals")
    .filter((goal): goal is Goal => typeof goal === "string" && isOption(GOALS, goal));

  if (!isSkipped && (!isOption(MODES, mode) || !isModeForAge(mode, profile.age_group))) {
    return { status: "error", fieldErrors: { mode: "Pilih peran yang sesuai usiamu." } };
  }

  const supabase = await requireDatabase();
  const saved = await supabase
    .from("user_preferences")
    .update({ goals: isSkipped ? [] : goals })
    .eq("user_id", user.id);
  if (saved.error) return { status: "error", message: getDatabaseErrorMessage(saved.error) };
  if (!isSkipped) {
    const { error } = await supabase.from("profiles").update({ mode }).eq("user_id", user.id);
    if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
  }

  if (isOnboarding) {
    const failed = await finishPreferences(supabase, user.id, preferences.content);
    if (failed) return failed;
    redirect(preferences.content === "universal" ? "/onboarding/selesai" : "/onboarding");
  }
  revalidatePath("/", "layout");
  return SAVED;
}

/** Ukuran teks dan animasi. Berlaku di semua perangkat yang memakai akun ini. */
export async function saveAccessibility(textSize: string, motion: string): Promise<{ error?: string }> {
  const { user } = await requireAccount();
  if (!isOption(TEXT_SIZES, textSize) || !isOption(MOTIONS, motion)) return { error: "Pilihan ini tidak tersedia." };
  const supabase = await requireDatabase();
  const { error } = await supabase
    .from("user_preferences")
    .update({ text_size: textSize, motion })
    .eq("user_id", user.id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
}

/** Menyimpan pintasan Beranda sesuai urutannya. `null` mengembalikan bawaan kelompok usia. */
export async function saveShortcuts(ids: string[] | null): Promise<{ error?: string }> {
  const { user, profile, preferences } = await requireAccount();
  if (ids !== null) {
    const isValid =
      Array.isArray(ids) &&
      ids.length >= MIN_TILES &&
      ids.length <= MAX_TILES &&
      new Set(ids).size === ids.length &&
      ids.every((id) => isOption(TILES, id) && isTileFor(id, preferences.content, profile.age_group));
    if (!isValid) return { error: `Pilih ${MIN_TILES} sampai ${MAX_TILES} pintasan yang tersedia.` };
  }
  const supabase = await requireDatabase();
  const { error } = await supabase.from("user_preferences").update({ shortcuts: ids }).eq("user_id", user.id);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  return {};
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

  const profile = await supabase.from("profiles").update({ display_name: displayName, avatar }).eq("user_id", user.id);
  if (profile.error) return { status: "error", message: getDatabaseErrorMessage(profile.error) };

  if (isOnboarding) redirect("/onboarding");
  revalidatePath("/", "layout");
  return SAVED;
}

/** Dipakai di onboarding langkah 4 dan di halaman pengaturan. Kota boleh dikosongkan. */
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

  // Jam sahur dan berbuka ikut berubah bersama kotanya.
  const ramadanError = await updateRamadanTimes(supabase, { city: city?.id ?? null, prayer_method: method });
  if (ramadanError) return { status: "error", message: ramadanError };
  revalidatePath("/", "layout");
  return SAVED;
}

/** Menghapus akun secara permanen, setelah kata sandi diperiksa ulang. */
export async function deleteAccount(_previous: FormState, formData: FormData): Promise<FormState> {
  const password = readText(formData, "delete_password");
  if (!password) return { status: "error", fieldErrors: { delete_password: "Isi kata sandi." } };

  const user = await requireUser();
  const supabase = await requireDatabase();

  const passwordError = await checkPassword(user.email ?? "", password);
  if (passwordError) {
    return passwordError.code === "invalid_credentials"
      ? { status: "error", fieldErrors: { delete_password: "Kata sandi belum cocok." } }
      : { status: "error", message: getCommonErrorMessage(passwordError) };
  }

  // Berkas dihapus lebih dulu, karena lokasinya ikut hilang bersama akun.
  if (!(await deleteAllMemoryFiles(supabase)) || !(await deleteAllProofFiles(supabase))) {
    return {
      status: "error",
      message: "Foto dan berkasmu belum terhapus, jadi akunmu masih ada. Coba lagi sebentar lagi.",
    };
  }
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { status: "error", message: "Akun belum terhapus. Coba lagi sebentar lagi." };

  // Membersihkan cookie sesi di perangkat ini.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?status=akun-dihapus");
}
