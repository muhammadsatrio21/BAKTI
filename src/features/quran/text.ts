import "server-only";
import { SURAHS } from "./catalog";
import { splitBasmalah } from "./basmalah";
import { normalizeArabic, normalizeLatin } from "./search";

type SurahFile = { arabic: string[]; translation: string[][] };

export type Ayah = { number: number; arabic: string; translation: string; footnotes?: string };

/** Teks satu surah. Basmalah pembuka dipisah agar tidak terbaca sebagai bagian ayat pertama. */
export async function getSurahText(surah: number): Promise<{ basmalah?: string; ayahs: Ayah[] }> {
  const { default: file }: { default: SurahFile } = await import(`./data/${surah}.json`);
  const { basmalah, first } = splitBasmalah(surah, file.arabic[0]);
  return {
    basmalah,
    ayahs: file.arabic.map((arabic, index) => {
      const [translation, footnotes] = file.translation[index];
      return { number: index + 1, arabic: index === 0 ? first : arabic, translation, footnotes };
    }),
  };
}

type IndexedAyah = { surah: number; ayah: number; translation: string; latin: string; arabic: string };

let index: Promise<IndexedAyah[]> | undefined;

async function buildIndex(): Promise<IndexedAyah[]> {
  const surahs = await Promise.all(SURAHS.map(({ number }) => getSurahText(number)));
  return surahs.flatMap(({ ayahs }, position) =>
    ayahs.map(({ number, translation, arabic }) => ({
      surah: position + 1,
      ayah: number,
      translation,
      // Nomor catatan kaki bukan bagian dari kalimat yang dicari.
      latin: normalizeLatin(translation.replace(/\[\d+\]/g, "")),
      arabic: normalizeArabic(arabic),
    })),
  );
}

export const MAX_RESULTS = 50;

/** Mencari di seluruh terjemahan, atau di teks Arab jika kata kuncinya huruf Arab. */
export async function searchAyahs(query: string): Promise<{ total: number; results: IndexedAyah[] }> {
  const isArabic = /\p{Script=Arabic}/u.test(query);
  const wanted = isArabic ? normalizeArabic(query) : normalizeLatin(query);
  if (wanted.length < 3) return { total: 0, results: [] };

  // Disimpan di memori server. Jika gagal dimuat, pencarian berikutnya mencoba lagi.
  index ??= buildIndex().catch((error) => {
    index = undefined;
    throw error;
  });
  const found = (await index).filter((ayah) => (isArabic ? ayah.arabic : ayah.latin).includes(wanted));
  return { total: found.length, results: found.slice(0, MAX_RESULTS) };
}
