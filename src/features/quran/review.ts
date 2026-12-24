/**
 * Pintu pemeriksaan teks agama. Selama `false`, pengguna tidak melihat teksnya sama sekali.
 * Ubah menjadi `true` hanya setelah pemilik aplikasi menyatakan sudah memeriksa teksnya.
 */
const REVIEWED = { quran: false, dhikr: false };

/** `SHOW_UNREVIEWED_TEXT=1` hanya untuk melihat hasilnya di komputer sendiri. Jangan dipasang di Vercel. */
export function isReviewed(text: keyof typeof REVIEWED): boolean {
  return REVIEWED[text] || process.env.SHOW_UNREVIEWED_TEXT === "1";
}
