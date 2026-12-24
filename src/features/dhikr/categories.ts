/** Nomor hadis di HadeethEnc.com. Teksnya ada di hadiths.json dan tidak boleh diubah. */
export type DhikrItem = {
  hadith: number;
  /** Judul singkat dari kami, bukan bagian dari hadis. */
  title: string;
  /** Hanya diisi jika jumlahnya disebut di dalam teks hadisnya. */
  repeat?: number;
  /** Pengganti "Dibaca N kali" jika keterangannya perlu lebih jelas. */
  repeatLabel?: string;
};

const ITEMS = {
  pagiPetang: { hadith: 5490, title: "Doa ketika pagi dan petang" },
  petang: { hadith: 3008, title: "Doa ketika memasuki petang" },
  sayyidulIstigfar: { hadith: 5503, title: "Sayyidul istigfar" },
  tigaSurah: { hadith: 6082, title: "Al-Ikhlas, Al-Falaq, dan An-Nas", repeat: 3 },
  perlindungan: { hadith: 6093, title: "Memohon perlindungan dengan nama Allah", repeat: 3 },
  empatKalimat: { hadith: 5508, title: "Tasbih empat kalimat", repeat: 3 },
  tahlilSalat: { hadith: 6203, title: "Tahlil setelah salat" },
  mughirah: { hadith: 65102, title: "Tahlil dan pengakuan atas karunia Allah" },
  tasbihSalat: { hadith: 10948, title: "Tasbih, tahmid, dan takbir", repeat: 33, repeatLabel: "Masing-masing 33 kali" },
  ayatKursi: { hadith: 10950, title: "Ayat Kursi" },
  muaz: { hadith: 3518, title: "Memohon pertolongan untuk berzikir" },
  istigfarNabi: { hadith: 4808, title: "Istigfar Nabi setiap hari" },
  tobat: { hadith: 4809, title: "Ajakan bertobat" },
  istigfar: { hadith: 10576, title: "Lafaz istigfar" },
  ibrahimiyah: { hadith: 5377, title: "Selawat yang diajarkan Nabi" },
  azan: { hadith: 65087, title: "Berselawat setelah azan" },
  empatPerkataan: { hadith: 5475, title: "Empat perkataan yang dicintai Allah" },
  duaKalimat: { hadith: 5507, title: "Dua kalimat yang ringan diucapkan" },
  tasbihSeratus: { hadith: 5516, title: "Tasbih dan tahmid", repeat: 100 },
  tahlilSeratus: { hadith: 65905, title: "Tahlil", repeat: 100 },
  lisan: { hadith: 4716, title: "Membasahi lisan dengan zikir" },
} satisfies Record<string, DhikrItem>;

type DhikrCategory = { title: string; description: string; items: DhikrItem[] };

const I = ITEMS;
export const DHIKR_CATEGORIES = {
  pagi: {
    title: "Zikir pagi",
    description: "Mengawali hari",
    items: [I.pagiPetang, I.sayyidulIstigfar, I.tigaSurah, I.perlindungan, I.empatKalimat],
  },
  petang: {
    title: "Zikir petang",
    description: "Menutup hari",
    items: [I.pagiPetang, I.petang, I.sayyidulIstigfar, I.tigaSurah, I.perlindungan],
  },
  "setelah-salat": {
    title: "Setelah salat",
    description: "Bacaan di akhir salat",
    items: [I.tahlilSalat, I.mughirah, I.tasbihSalat, I.ayatKursi, I.muaz],
  },
  istigfar: {
    title: "Istigfar",
    description: "Memohon ampunan",
    items: [I.sayyidulIstigfar, I.istigfar, I.istigfarNabi, I.tobat],
  },
  selawat: { title: "Selawat", description: "Untuk Nabi Muhammad", items: [I.ibrahimiyah, I.azan] },
  harian: {
    title: "Zikir harian",
    description: "Kapan saja",
    items: [I.empatPerkataan, I.duaKalimat, I.tasbihSeratus, I.tahlilSeratus, I.lisan],
  },
} satisfies Record<string, DhikrCategory>;

export type DhikrCategoryKey = keyof typeof DHIKR_CATEGORIES;
