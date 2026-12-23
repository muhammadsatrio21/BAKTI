export const THEME_COOKIE = "bhakti-tema";

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

/** Memastikan nilai cookie valid. Nilai asing dianggap "ikuti sistem". */
export function parseTheme(value: string | undefined): Theme {
  return THEMES.find((theme) => theme === value) ?? "system";
}
