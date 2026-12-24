import { SURAHS, isAyah, type Surah } from "./catalog.ts";

/** Menyamakan huruf agar "al isra", "Al-Isrā’", dan "AL ISRA'" dianggap sama. */
export function normalizeLatin(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}|\u00ad/gu, "")
    .toLowerCase()
    .replace(/['’‘`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Membuang harakat dan menyamakan bentuk alif, supaya teks Arab bisa dicari tanpa harakat. */
export function normalizeArabic(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\p{M}\u0640\u06d6-\u06ed]/gu, "")
    .replace(/[ٱ]/g, "ا")
    .replace(/\s+/g, " ")
    .trim();
}

const compact = (text: string) => normalizeLatin(text).replaceAll(" ", "");

export function findSurahs(query: string): Surah[] {
  const wanted = compact(query);
  if (!wanted) return [];
  if (/^\d+$/.test(wanted)) return SURAHS.filter(({ number }) => String(number) === wanted);
  return SURAHS.filter(({ name }) => compact(name).includes(wanted));
}

/** Mengenali tujuan langsung seperti "2:255", "2 255", atau "Al-Baqarah 255". */
export function parseReference(query: string): { surah: number; ayah: number } | undefined {
  const match = /^(.+?)[\s:.]+(?:ayat\s+)?(\d{1,3})$/i.exec(query.trim());
  if (!match) return undefined;
  const wanted = compact(match[1].replace(/^(qs\.?|surah|surat)\s+/i, ""));
  const ayah = Number(match[2]);
  const surah = /^\d+$/.test(wanted) ? Number(wanted) : SURAHS.find(({ name }) => compact(name) === wanted)?.number;
  return surah && isAyah(surah, ayah) ? { surah, ayah } : undefined;
}
