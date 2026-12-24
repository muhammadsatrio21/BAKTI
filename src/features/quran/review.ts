/**
 * Pintu pemeriksaan teks agama. Selama `false`, pengguna tidak melihat teksnya sama sekali.
 * Ubah menjadi `true` hanya setelah pemilik aplikasi menyatakan sudah memeriksa teksnya.
 */
const REVIEWED = {
  // Pemilik aplikasi menyatakan sudah memeriksa keduanya pada 24 Desember 2026.
  quran: true,
  dhikr: true,
  // Kisah teladan. Pemilik aplikasi menyatakan sudah memeriksa teks dan sumbernya pada 24 Desember 2026.
  stories: true,
};

/** `SHOW_UNREVIEWED_TEXT=1` hanya untuk melihat hasilnya di komputer sendiri. Jangan dipasang di Vercel. */
export function isReviewed(text: keyof typeof REVIEWED): boolean {
  return REVIEWED[text] || process.env.SHOW_UNREVIEWED_TEXT === "1";
}
