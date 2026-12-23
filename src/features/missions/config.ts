/** Nilai kategori harus sama dengan aturan `check` di database. */
export const CATEGORIES = {
  adab: { label: "Adab kepada orang tua" },
  membantu: { label: "Membantu orang tua" },
  mendoakan: { label: "Mendoakan orang tua" },
  empati: { label: "Empati dan perhatian" },
  kemandirian: { label: "Kemandirian" },
  "tanggung-jawab": { label: "Tanggung jawab" },
  lisan: { label: "Menjaga lisan" },
  kebersamaan: { label: "Kebersamaan keluarga" },
} as const;

export type Category = keyof typeof CATEGORIES;

/** Level hanya menandai banyaknya kegiatan yang diikuti, bukan nilai bakti seseorang. */
export const LEVELS = [
  { name: "Benih Kebaikan", minXp: 0 },
  { name: "Tunas Bhakti", minXp: 200 },
  { name: "Bertumbuh", minXp: 700 },
  { name: "Sahabat Keluarga", minXp: 1500 },
  { name: "Inspirasi Kebaikan", minXp: 3000 },
] as const;

export function getLevel(totalXp: number) {
  const index = LEVELS.findLastIndex(({ minXp }) => totalXp >= minXp);
  const current = LEVELS[Math.max(index, 0)];
  const next = LEVELS[index + 1];
  const progress = next ? (totalXp - current.minXp) / (next.minXp - current.minXp) : 1;
  return { number: Math.max(index, 0) + 1, name: current.name, next, percent: Math.floor(progress * 100) };
}

export const INITIATIVE_TITLE_MAX = 80;
export const INITIATIVE_NOTE_MAX = 300;

export function validateInitiativeTitle(value: string): string | undefined {
  const title = value.trim();
  if (title.length < 3) return "Tulis kebaikan yang kamu lakukan, minimal 3 huruf.";
  if (title.length > INITIATIVE_TITLE_MAX) return `Maksimal ${INITIATIVE_TITLE_MAX} huruf.`;
}

export function validateInitiativeNote(value: string): string | undefined {
  if (value.trim().length > INITIATIVE_NOTE_MAX) return `Catatan maksimal ${INITIATIVE_NOTE_MAX} huruf.`;
}
