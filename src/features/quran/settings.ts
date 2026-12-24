export type QuranSettings = { font_size: number; show_translation: boolean };

/** Ukuran teks Arab dalam piksel. `font_size` di database adalah urutannya, mulai dari 1. */
export const FONT_SIZES = [24, 28, 33, 39, 46];

export const DEFAULT_SETTINGS: QuranSettings = { font_size: 2, show_translation: true };

export function isQuranSettings({ font_size, show_translation }: QuranSettings): boolean {
  return FONT_SIZES[font_size - 1] !== undefined && typeof show_translation === "boolean";
}
