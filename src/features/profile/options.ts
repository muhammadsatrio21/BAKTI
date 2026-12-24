/** Pilihan profil. Nilainya harus sama dengan aturan `check` di database. */

/** Peran bersifat opsional dan tidak memberi hak akses apa pun. */
export const MODES = {
  individual: { label: "Umum", description: "Tidak memilih peran tertentu." },
  child: { label: "Anak dengan pendampingan" },
  student: { label: "Pelajar" },
  santri: { label: "Santri atau santriwati" },
  university: { label: "Mahasiswa" },
  worker: { label: "Pekerja" },
  guardian: { label: "Orang tua atau wali" },
  educator: { label: "Pendidik" },
} as const;

/** Rentang usia. Kuncinya tersimpan di database, jadi jangan diganti. */
export const AGE_GROUPS = {
  under_13: { label: "Anak", range: "6–12 tahun" },
  teen: { label: "Remaja", range: "13–17 tahun" },
  adult: { label: "Dewasa", range: "18–59 tahun" },
  senior: { label: "Lansia", range: "60+ tahun" },
} as const;

export const GOALS = {
  bakti: { label: "Lebih berbakti kepada orang tua" },
  akhlak: { label: "Memperbaiki akhlak" },
  ibadah: { label: "Membangun kebiasaan ibadah" },
  keluarga: { label: "Lebih dekat dengan keluarga" },
  tantangan: { label: "Mengikuti tantangan kebaikan" },
} as const;

export const TEXT_SIZES = {
  normal: { label: "Normal" },
  large: { label: "Besar" },
  xlarge: { label: "Sangat besar" },
} as const;

export const MOTIONS = {
  normal: { label: "Normal" },
  minimal: { label: "Minimal", description: "Tanpa animasi pembuka." },
  reduced: { label: "Dikurangi", description: "Hampir tanpa gerakan." },
} as const;

export const CONTENT_PREFERENCES = {
  islamic: { label: "Islami", description: "Termasuk jadwal salat dan misi bernuansa ibadah." },
  universal: { label: "Universal", description: "Fokus pada kebaikan dan hubungan keluarga." },
} as const;

export const FAMILY_CONTEXTS = {
  together: { label: "Tinggal bersama orang tua atau wali" },
  apart: { label: "Tinggal berjauhan" },
  passed: { label: "Orang tua sudah wafat" },
  unspecified: { label: "Tidak ingin menjawab" },
} as const;

export const AVATARS = {
  leaf: { label: "Daun" },
  flower: { label: "Bunga" },
  sun: { label: "Matahari" },
  moon: { label: "Bulan" },
  star: { label: "Bintang" },
  heart: { label: "Hati" },
} as const;

export type Mode = keyof typeof MODES;
export type AgeGroup = keyof typeof AGE_GROUPS;
export type Goal = keyof typeof GOALS;
export type TextSize = keyof typeof TEXT_SIZES;
export type Motion = keyof typeof MOTIONS;
export type ContentPreference = keyof typeof CONTENT_PREFERENCES;
export type FamilyContext = keyof typeof FAMILY_CONTEXTS;
export type Avatar = keyof typeof AVATARS;

export const isOption = <T extends object>(options: T, value: string): value is Extract<keyof T, string> =>
  Object.hasOwn(options, value);

export const requireOption = (options: object, message: string) => (value: string) =>
  isOption(options, value) ? undefined : message;

/** 18 tahun ke atas. Database memakai aturan yang sama di private.is_grown_up. */
export const isGrownUp = (ageGroup: AgeGroup) => ageGroup === "adult" || ageGroup === "senior";

export const getAgeLabel = (ageGroup: AgeGroup) => `${AGE_GROUPS[ageGroup].label}, ${AGE_GROUPS[ageGroup].range}`;

/** Peran yang bisa dipilih pada usia ini. Database memeriksa aturan yang sama (profiles_mode_age_check). */
export function isModeForAge(mode: Mode, ageGroup: AgeGroup): boolean {
  if (mode === "child") return !isGrownUp(ageGroup);
  if (mode === "guardian" || mode === "educator") return isGrownUp(ageGroup);
  if (mode === "university" || mode === "worker") return ageGroup !== "under_13";
  return true;
}

export const getDefaultMode = (ageGroup: AgeGroup): Mode => (ageGroup === "under_13" ? "child" : "individual");

export function validateDisplayName(value: string): string | undefined {
  const name = value.trim();
  if (name.length < 2) return "Isi nama tampilan, minimal 2 huruf.";
  if (name.length > 40) return "Nama tampilan maksimal 40 huruf.";
}
