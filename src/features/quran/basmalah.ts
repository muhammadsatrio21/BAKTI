/** Disalin dari ayat pertama Al-Fatihah di data Tanzil. */
export const BASMALAH = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";

/**
 * Tanzil menulis basmalah menyatu dengan ayat pertama. Al-Fatihah tidak dipisah karena basmalah adalah ayat
 * pertamanya, dan At-Taubah memang tidak diawali basmalah.
 */
export function splitBasmalah(surah: number, firstAyah: string): { basmalah?: string; first: string } {
  if (surah === 1 || !firstAyah.startsWith(`${BASMALAH} `)) return { first: firstAyah };
  return { basmalah: BASMALAH, first: firstAyah.slice(BASMALAH.length + 1) };
}
