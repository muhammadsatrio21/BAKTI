/** Nama Latin mengikuti penulisan Kementerian Agama. Isi: nama, nama Arab, jumlah ayat. */
const SURAH_ROWS: [string, string, number][] = [
  ["Al-Fatihah", "الفاتحة", 7],
  ["Al-Baqarah", "البقرة", 286],
  ["Ali ’Imran", "آل عمران", 200],
  ["An-Nisa’", "النساء", 176],
  ["Al-Ma’idah", "المائدة", 120],
  ["Al-An’am", "الأنعام", 165],
  ["Al-A’raf", "الأعراف", 206],
  ["Al-Anfal", "الأنفال", 75],
  ["At-Taubah", "التوبة", 129],
  ["Yunus", "يونس", 109],
  ["Hud", "هود", 123],
  ["Yusuf", "يوسف", 111],
  ["Ar-Ra’d", "الرعد", 43],
  ["Ibrahim", "ابراهيم", 52],
  ["Al-Hijr", "الحجر", 99],
  ["An-Nahl", "النحل", 128],
  ["Al-Isra’", "الإسراء", 111],
  ["Al-Kahf", "الكهف", 110],
  ["Maryam", "مريم", 98],
  ["Taha", "طه", 135],
  ["Al-Anbiya’", "الأنبياء", 112],
  ["Al-Hajj", "الحج", 78],
  ["Al-Mu’minun", "المؤمنون", 118],
  ["An-Nur", "النور", 64],
  ["Al-Furqan", "الفرقان", 77],
  ["Asy-Syu’ara’", "الشعراء", 227],
  ["An-Naml", "النمل", 93],
  ["Al-Qasas", "القصص", 88],
  ["Al-’Ankabut", "العنكبوت", 69],
  ["Ar-Rum", "الروم", 60],
  ["Luqman", "لقمان", 34],
  ["As-Sajdah", "السجدة", 30],
  ["Al-Ahzab", "الأحزاب", 73],
  ["Saba’", "سبإ", 54],
  ["Fatir", "فاطر", 45],
  ["Yasin", "يس", 83],
  ["As-Saffat", "الصافات", 182],
  ["Sad", "ص", 88],
  ["Az-Zumar", "الزمر", 75],
  ["Gafir", "غافر", 85],
  ["Fussilat", "فصلت", 54],
  ["Asy-Syura", "الشورى", 53],
  ["Az-Zukhruf", "الزخرف", 89],
  ["Ad-Dukhan", "الدخان", 59],
  ["Al-Jasiyah", "الجاثية", 37],
  ["Al-Ahqaf", "الأحقاف", 35],
  ["Muhammad", "محمد", 38],
  ["Al-Fath", "الفتح", 29],
  ["Al-Hujurat", "الحجرات", 18],
  ["Qaf", "ق", 45],
  ["Az-Zariyat", "الذاريات", 60],
  ["At-Tur", "الطور", 49],
  ["An-Najm", "النجم", 62],
  ["Al-Qamar", "القمر", 55],
  ["Ar-Rahman", "الرحمن", 78],
  ["Al-Waqi’ah", "الواقعة", 96],
  ["Al-Hadid", "الحديد", 29],
  ["Al-Mujadalah", "المجادلة", 22],
  ["Al-Hasyr", "الحشر", 24],
  ["Al-Mumtahanah", "الممتحنة", 13],
  ["As-Saff", "الصف", 14],
  ["Al-Jumu’ah", "الجمعة", 11],
  ["Al-Munafiqun", "المنافقون", 11],
  ["At-Tagabun", "التغابن", 18],
  ["At-Talaq", "الطلاق", 12],
  ["At-Tahrim", "التحريم", 12],
  ["Al-Mulk", "الملك", 30],
  ["Al-Qalam", "القلم", 52],
  ["Al-Haqqah", "الحاقة", 52],
  ["Al-Ma’arij", "المعارج", 44],
  ["Nuh", "نوح", 28],
  ["Al-Jinn", "الجن", 28],
  ["Al-Muzzammil", "المزمل", 20],
  ["Al-Muddassir", "المدثر", 56],
  ["Al-Qiyamah", "القيامة", 40],
  ["Al-Insan", "الانسان", 31],
  ["Al-Mursalat", "المرسلات", 50],
  ["An-Naba’", "النبإ", 40],
  ["An-Nazi’at", "النازعات", 46],
  ["’Abasa", "عبس", 42],
  ["At-Takwir", "التكوير", 29],
  ["Al-Infitar", "الإنفطار", 19],
  ["Al-Mutaffifin", "المطففين", 36],
  ["Al-Insyiqaq", "الإنشقاق", 25],
  ["Al-Buruj", "البروج", 22],
  ["At-Tariq", "الطارق", 17],
  ["Al-A’la", "الأعلى", 19],
  ["Al-Gasyiyah", "الغاشية", 26],
  ["Al-Fajr", "الفجر", 30],
  ["Al-Balad", "البلد", 20],
  ["Asy-Syams", "الشمس", 15],
  ["Al-Lail", "الليل", 21],
  ["Ad-Duha", "الضحى", 11],
  ["Asy-Syarh", "الشرح", 8],
  ["At-Tin", "التين", 8],
  ["Al-’Alaq", "العلق", 19],
  ["Al-Qadr", "القدر", 5],
  ["Al-Bayyinah", "البينة", 8],
  ["Az-Zalzalah", "الزلزلة", 8],
  ["Al-’Adiyat", "العاديات", 11],
  ["Al-Qari’ah", "القارعة", 11],
  ["At-Takasur", "التكاثر", 8],
  ["Al-’Asr", "العصر", 3],
  ["Al-Humazah", "الهمزة", 9],
  ["Al-Fil", "الفيل", 5],
  ["Quraisy", "قريش", 4],
  ["Al-Ma’un", "الماعون", 7],
  ["Al-Kausar", "الكوثر", 3],
  ["Al-Kafirun", "الكافرون", 6],
  ["An-Nasr", "النصر", 3],
  ["Al-Lahab", "المسد", 5],
  ["Al-Ikhlas", "الإخلاص", 4],
  ["Al-Falaq", "الفلق", 5],
  ["An-Nas", "الناس", 6],
];

export type Surah = { number: number; name: string; arabicName: string; ayahCount: number };

export const SURAHS: Surah[] = SURAH_ROWS.map(([name, arabicName, ayahCount], index) => ({
  number: index + 1,
  name,
  arabicName,
  ayahCount,
}));

/** Awal setiap juz [surah, ayat] menurut Mushaf Standar Indonesia. Pembagian mushaf Madinah sedikit berbeda. */
export const JUZ_STARTS: [number, number][] = [
  [1, 1], [2, 142], [2, 253], [3, 92], [4, 24], [4, 148], [5, 83], [6, 111], [7, 88], [8, 41], [9, 94], [11, 6], [12, 53], [15, 2], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 60], [29, 45], [33, 31], [36, 22], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1],
];

export function getSurah(number: number): Surah | undefined {
  return SURAHS[number - 1];
}

/** Membaca nomor surah dari alamat halaman. "002" atau "2.0" tidak diterima. */
export function parseSurah(value: string): Surah | undefined {
  return /^[1-9]\d{0,2}$/.test(value) ? getSurah(Number(value)) : undefined;
}

export function isAyah(surah: number, ayah: number): boolean {
  const found = Number.isInteger(surah) && getSurah(surah);
  return Boolean(found) && Number.isInteger(ayah) && ayah >= 1 && ayah <= SURAHS[surah - 1].ayahCount;
}

/** Nomor juz yang dimulai tepat di ayat ini, jika ada. */
export function getJuzStartingAt(surah: number, ayah: number): number | undefined {
  const index = JUZ_STARTS.findIndex(([startSurah, startAyah]) => startSurah === surah && startAyah === ayah);
  return index < 0 ? undefined : index + 1;
}

export function getAyahHref(surah: number, ayah: number): string {
  return `/worship/quran/${surah}#ayat-${ayah}`;
}
