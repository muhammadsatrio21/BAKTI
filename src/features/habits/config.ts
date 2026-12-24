import type { ContentPreference, FamilyContext } from "../profile/options";

/** Jenis kebiasaan. Kuncinya harus sama dengan aturan `check` di database. */
export const HABIT_KINDS = {
  salat: { label: "Salat" },
  quran: { label: "Al-Qur’an" },
  doa: { label: "Doa" },
  zikir: { label: "Zikir" },
  keluarga: { label: "Keluarga" },
  adab: { label: "Adab" },
  belajar: { label: "Belajar" },
  lainnya: { label: "Lainnya" },
} as const;

export type HabitKind = keyof typeof HABIT_KINDS;

export type Habit = {
  id: string;
  kind: HabitKind;
  title: string;
  /** 0 = Senin sampai 6 = Minggu. */
  days: number[];
  /** Dari database berbentuk "18:30:00". */
  remind_at: string | null;
  is_active: boolean;
};

export const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;
export const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];

/** Batas melengkapi catatan. Database memakai angka yang sama. */
export const MAX_DAYS_BACK = 7;

type Suggestion = {
  kind: HabitKind;
  title: string;
  /** Hanya untuk konten Islami. */
  isIslamic?: boolean;
  /** Tidak disarankan jika orang tua sudah wafat. */
  needsParents?: boolean;
};

export const SUGGESTIONS = {
  salat: { kind: "salat", title: "Salat lima waktu", isIslamic: true },
  quran: { kind: "quran", title: "Membaca Al-Qur’an", isIslamic: true },
  "doa-orang-tua": { kind: "doa", title: "Mendoakan orang tua", isIslamic: true },
  zikir: { kind: "zikir", title: "Berzikir", isIslamic: true },
  "menyapa-orang-tua": { kind: "keluarga", title: "Menyapa orang tua", needsParents: true },
  "membantu-keluarga": { kind: "keluarga", title: "Membantu keluarga" },
  "menjaga-adab": { kind: "adab", title: "Berbicara dengan lembut" },
  belajar: { kind: "belajar", title: "Membaca satu materi" },
} satisfies Record<string, Suggestion>;

export type SuggestionId = keyof typeof SUGGESTIONS;

/** Saran yang cocok dan belum dipakai, supaya tidak ada kebiasaan ganda. */
export function getSuggestions(content: ContentPreference, familyContext: FamilyContext, titles: string[]) {
  const used = new Set(titles.map((title) => title.toLowerCase()));
  return (Object.entries(SUGGESTIONS) as [SuggestionId, Suggestion][])
    .filter(
      ([, { title, isIslamic, needsParents }]) =>
        (!isIslamic || content === "islamic") &&
        (!needsParents || familyContext !== "passed") &&
        !used.has(title.toLowerCase()),
    )
    .map(([id, { kind, title }]) => ({ id, kind, title }));
}

/** "Setiap hari", "Senin sampai Jumat", atau daftar harinya. */
export function describeDays(days: number[]): string {
  const sorted = [...days].sort();
  if (sorted.length === 7) return "Setiap hari";
  if (sorted.join() === "0,1,2,3,4") return "Senin sampai Jumat";
  return sorted.map((day) => DAY_NAMES[day]).join(", ");
}

/** Membaca pilihan hari dari formulir. `null` jika ada yang bukan hari. */
export function parseDays(values: string[]): number[] | null {
  if (!values.every((value) => /^[0-6]$/.test(value))) return null;
  return [...new Set(values.map(Number))].sort();
}

export const HABIT_TITLE_MAX = 60;

export function validateHabitTitle(value: string): string | undefined {
  const title = value.trim();
  if (title.length < 2) return "Tulis nama kebiasaan, minimal 2 huruf.";
  if (title.length > HABIT_TITLE_MAX) return `Maksimal ${HABIT_TITLE_MAX} huruf.`;
}
