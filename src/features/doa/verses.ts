/**
 * Ayat Al-Qur'an yang dipakai di halaman doa dan Academy.
 *
 * Teks disalin dari sumbernya, bukan diketik ulang. Jangan mengubah satu huruf pun.
 * - Arab: Tanzil, teks "Simple" (https://tanzil.net), lewat dataset fawazahmed0/quran-api.
 * - Terjemahan: Kementerian Agama RI dari QuranEnc.com, versi 1.0.1.
 */

/**
 * Pemilik aplikasi menyatakan sudah memeriksa semua teks di bawah pada 24 Desember 2026.
 * Ubah menjadi `false` bila menambah ayat yang belum diperiksa.
 */
export const VERSES_REVIEWED: boolean = true;

export type Verse = { surah: string; reference: string; arabic: string; translation: string };

export const VERSES = {
  "17:24": {
    surah: "Al-Isra’",
    reference: "17:24",
    arabic: "وَاخْفِضْ لَهُمَا جَنَاحَ الذُّلِّ مِنَ الرَّحْمَةِ وَقُلْ رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا",
    translation: 'Dan rendahkanlah dirimu terhadap keduanya dengan penuh kasih sayang dan ucapkanlah, "Wahai Tuhanku! Sayangilah keduanya sebagaimana mereka berdua telah mendidik aku pada waktu kecil."',
  },
  "14:41": {
    surah: "Ibrahim",
    reference: "14:41",
    arabic: "رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ",
    translation: 'Ya Tuhan kami, ampunilah aku dan kedua ibu bapakku dan semua orang yang beriman pada hari diadakan perhitungan (hari Kiamat)."',
  },
  "21:83": {
    surah: "Al-Anbiya’",
    reference: "21:83",
    arabic: "۞ وَأَيُّوبَ إِذْ نَادَىٰ رَبَّهُ أَنِّي مَسَّنِيَ الضُّرُّ وَأَنْتَ أَرْحَمُ الرَّاحِمِينَ",
    translation: 'Dan (ingatlah kisah) Ayub, ketika dia berdoa kepada Tuhannya, "(Ya Tuhanku), sungguh, aku telah ditimpa penyakit, padahal Engkau Tuhan Yang Maha Penyayang dari semua yang penyayang."',
  },
  "26:80": {
    surah: "Asy-Syu’ara’",
    reference: "26:80",
    arabic: "وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ",
    translation: "dan apabila aku sakit, Dialah yang menyembuhkan aku,",
  },
  "71:28": {
    surah: "Nuh",
    reference: "71:28",
    arabic: "رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَنْ دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ وَلَا تَزِدِ الظَّالِمِينَ إِلَّا تَبَارًا",
    translation: 'Ya Tuhanku, ampunilah aku, ibu bapakku, dan siapa pun yang memasuki rumahku dengan beriman dan semua orang yang beriman laki-laki dan perempuan. Dan janganlah Engkau tambahkan bagi orang-orang yang zalim itu selain kehancuran."',
  },
} as const satisfies Record<string, Verse>;

export type VerseKey = keyof typeof VERSES;
