/**
 * Satu sumber gaya tombol, dipakai Button dan LinkButton.
 * primary = tindakan utama, secondary = pilihan lain, gold = ajakan di kartu berilustrasi, danger = menghapus.
 */
export const BUTTON_VARIANTS = {
  primary: "bg-action text-on-action hover:bg-action-hover",
  secondary: "border border-line bg-primary-soft text-link hover:bg-primary-soft-hover",
  gold: "bg-gold text-on-gold hover:bg-gold-hover focus-visible:outline-gold",
  danger: "border border-danger text-danger hover:bg-danger-bg",
};

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;

export const BUTTON_BASE =
  "items-center justify-center gap-2 rounded-button font-heading font-semibold transition-[background-color,transform] duration-200 active:scale-[0.98]";

/** Nonaktif tampil netral, supaya tidak tertukar dengan tombol yang sedang memuat. */
export const BUTTON_DISABLED = "cursor-not-allowed border border-line bg-surface-2 text-muted active:scale-100";
