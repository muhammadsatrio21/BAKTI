import type { FamilyContext } from "../profile/options";

/** Pertanyaan pemandu. Kuncinya harus sama dengan aturan `check` di database. */
export const PROMPTS = {
  kebaikan: { label: "Kebaikan apa yang aku lakukan hari ini?" },
  syukur: { label: "Apa yang aku syukuri hari ini?" },
  perbaikan: { label: "Apa yang ingin aku perbaiki?" },
  keluarga: { label: "Bagaimana aku bisa membantu keluargaku?" },
  kenangan: { label: "Kenangan baik apa yang ingin aku simpan?" },
  ramadan: { label: "Apa yang ingin aku jaga dari Ramadan hari ini?" },
} as const;

export const MOODS = {
  senang: { label: "Senang" },
  tenang: { label: "Tenang" },
  biasa: { label: "Biasa" },
  lelah: { label: "Lelah" },
  sedih: { label: "Sedih" },
} as const;

export type Prompt = keyof typeof PROMPTS;
export type Mood = keyof typeof MOODS;

export type Journal = {
  id: string;
  day: string;
  prompt: Prompt | null;
  mood: Mood | null;
  body: string;
};

/**
 * Pertanyaan tentang kenangan hanya muncul jika orang tua sudah wafat, dan didahulukan.
 * Pertanyaan Ramadan hanya muncul saat jurnal dibuka dari Mode Ramadan.
 */
export function getPrompts(familyContext: FamilyContext): Partial<typeof PROMPTS> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { kenangan, ramadan, ...others } = PROMPTS;
  return familyContext === "passed" ? { kenangan, ...others } : others;
}

export const JOURNAL_MAX = 5000;

export function validateJournalBody(value: string): string | undefined {
  if (!value.trim()) return "Tulis sesuatu dulu, satu kalimat juga boleh.";
  if (value.length > JOURNAL_MAX) return `Maksimal ${JOURNAL_MAX} huruf. Lanjutkan di jurnal baru, ya.`;
}

export const SEARCH_MAX = 60;

/** Membersihkan kata pencarian. Tanda `%`, `_`, `*`, dan `\` punya arti khusus di database. */
export const normalizeSearch = (value: unknown) =>
  typeof value === "string"
    ? value
        .replace(/[%_*\\]/g, " ")
        .trim()
        .slice(0, SEARCH_MAX)
    : "";
