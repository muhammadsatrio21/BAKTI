/**
 * Pintu pemeriksaan teks agama. Selama `false`, pengguna tidak melihat teksnya sama sekali.
 * Ubah menjadi `true` hanya setelah pemilik aplikasi menyatakan sudah memeriksa teksnya.
 */
// Pemilik aplikasi menyatakan sudah memeriksa keduanya pada 24 Desember 2026.
const REVIEWED = { quran: true, dhikr: true };

/** `SHOW_UNREVIEWED_TEXT=1` hanya untuk melihat hasilnya di komputer sendiri. Jangan dipasang di Vercel. */
export function isReviewed(text: keyof typeof REVIEWED): boolean {
  return REVIEWED[text] || process.env.SHOW_UNREVIEWED_TEXT === "1";
}
