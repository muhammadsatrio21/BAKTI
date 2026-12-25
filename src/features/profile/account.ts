import "server-only";
import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { requireUser } from "@/lib/auth/session";
import { createSupabaseClient } from "@/lib/auth/supabase";
import type { TileId } from "@/features/personalization/config";
import {
  isGrownUp,
  type AgeGroup,
  type Avatar,
  type ContentPreference,
  type FamilyContext,
  type Goal,
  type Mode,
  type Motion,
  type TextSize,
} from "./options";

export type Profile = {
  mode: Mode;
  age_group: AgeGroup;
  display_name: string | null;
  avatar: Avatar;
  onboarding_completed_at: string | null;
};

export type Preferences = {
  content: ContentPreference;
  family_context: FamilyContext;
  city: string | null;
  prayer_method: string;
  timezone: string;
  /** `null` jika langkah tujuan belum pernah dibuka. */
  goals: Goal[] | null;
  /** `null` berarti mengikuti bawaan kelompok usia. */
  text_size: TextSize | null;
  motion: Motion | null;
  /** Target hari berkegiatan dalam sepekan. `null` berarti tanpa target. */
  weekly_target: number | null;
  /** Pintasan Beranda sesuai urutan pilihan. `null` berarti bawaan kelompok usia. */
  shortcuts: TileId[] | null;
};

export type Account = {
  user: User;
  profile: Profile | null;
  preferences: Preferences | null;
  /** `false` untuk pengguna di bawah 18 tahun yang belum disetujui wali. */
  isActive: boolean;
};

/** Klien database untuk halaman yang sudah pasti login. */
export async function requireDatabase() {
  const supabase = await createSupabaseClient();
  if (!supabase) redirect("/login");
  return supabase;
}

/** Data akun yang sedang login. `cache` membuatnya hanya dibaca sekali per halaman. */
export const getAccount = cache(async (): Promise<Account> => {
  const user = await requireUser();
  const supabase = await requireDatabase();

  const [profile, preferences, link] = await Promise.all([
    supabase
      .from("profiles")
      .select("mode, age_group, display_name, avatar, onboarding_completed_at")
      .eq("user_id", user.id)
      .maybeSingle<Profile>(),
    supabase
      .from("user_preferences")
      .select("content, family_context, city, prayer_method, timezone, goals, text_size, motion, weekly_target, shortcuts")
      .eq("user_id", user.id)
      .maybeSingle<Preferences>(),
    supabase.from("guardian_links").select("child_id").eq("child_id", user.id).maybeSingle(),
  ]);

  const error = profile.error ?? preferences.error ?? link.error;
  // Ditangkap oleh error.tsx, yang menampilkan tombol coba lagi.
  if (error) throw new Error("Data akun gagal dimuat", { cause: error });

  return {
    user,
    profile: profile.data,
    preferences: preferences.data,
    isActive: (profile.data !== null && isGrownUp(profile.data.age_group)) || link.data !== null,
  };
});

/** Pasang di setiap halaman aplikasi. Mengalihkan ke onboarding jika belum selesai. */
export async function requireAccount() {
  const { user, profile, preferences, isActive } = await getAccount();
  if (!profile?.display_name || !profile.onboarding_completed_at || !preferences || !isActive) redirect("/onboarding");
  return { user, profile: { ...profile, display_name: profile.display_name }, preferences };
}
