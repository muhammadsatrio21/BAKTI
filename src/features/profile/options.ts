/** Pilihan profil. Nilainya harus sama dengan aturan `check` di database. */

export const MODES = {
  individual: { label: "Individu", description: "Untuk membangun kebiasaan baikku sendiri." },
  child: { label: "Anak dengan pendampingan", description: "Dipakai anak bersama orang tua atau wali." },
  guardian: { label: "Orang tua atau wali", description: "Mendampingi anak dan ikut bertumbuh." },
  student: { label: "Siswa atau santri", description: "Untuk pelajar di sekolah atau pesantren." },
  educator: {
    label: "Guru atau pengurus",
    description: "Dimulai sebagai akun pribadi. Akses sekolah atau pesantren nanti lewat undangan resmi.",
  },
} as const;

export const AGE_GROUPS = {
  under_13: { label: "Di bawah 13 tahun" },
  teen: { label: "13 sampai 17 tahun" },
  adult: { label: "18 tahun ke atas" },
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
export type ContentPreference = keyof typeof CONTENT_PREFERENCES;
export type FamilyContext = keyof typeof FAMILY_CONTEXTS;
export type Avatar = keyof typeof AVATARS;

export const isOption = <T extends object>(options: T, value: string): value is Extract<keyof T, string> =>
  Object.hasOwn(options, value);

export const requireOption = (options: object, message: string) => (value: string) =>
  isOption(options, value) ? undefined : message;

/** Mode dan usia harus cocok. Database memeriksa aturan yang sama. */
export function validateAgeForMode(ageGroup: string, mode: string): string | undefined {
  if (!isOption(AGE_GROUPS, ageGroup)) return "Pilih kelompok usia.";
  if (mode === "child" && ageGroup === "adult") return "Mode anak dengan pendampingan untuk usia di bawah 18 tahun.";
  if ((mode === "guardian" || mode === "educator") && ageGroup !== "adult") {
    return "Mode ini untuk usia 18 tahun ke atas.";
  }
}

export function validateDisplayName(value: string): string | undefined {
  const name = value.trim();
  if (name.length < 2) return "Isi nama tampilan, minimal 2 huruf.";
  if (name.length > 40) return "Nama tampilan maksimal 40 huruf.";
}
