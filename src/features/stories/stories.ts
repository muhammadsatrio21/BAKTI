import type { AgeGroup, FamilyContext } from "../profile/options";

/**
 * Kisah teladan. Kunci setiap kisah menjadi alamat halaman dan disimpan di story_progress,
 * jadi jangan diganti setelah dipakai. Hanya huruf kecil dan tanda hubung.
 *
 * Aturan menulis:
 * - Ceritakan hanya yang ada di sumbernya. Jangan menambah nama, dialog, perasaan, atau keutamaan.
 * - Setiap bagian menunjuk ayat atau hadisnya, dan teks aslinya tampil utuh di bawah bagian itu.
 * - `lesson` dan `question` adalah tulisan BHAKTI, bukan bagian dari sumber.
 * - Setelah mengubah isi, minta diperiksa lagi (lihat REVIEWED di features/quran/review.ts).
 */

export type Source =
  /** Surah, ayat pertama, dan ayat terakhir. */
  | { quran: [surah: number, from: number, to: number] }
  /** Nomor hadis di HadeethEnc.com. */
  | { hadith: number };

export const STORY_CATEGORIES = {
  nabi: { label: "Para nabi" },
  "birrul-walidain": { label: "Berbakti kepada orang tua" },
  keluarga: { label: "Keluarga" },
  sahabat: { label: "Sahabat" },
  akhlak: { label: "Akhlak" },
} as const;

export type StoryCategory = keyof typeof STORY_CATEGORIES;

export type SceneId = "sumur" | "semut" | "oasis" | "jalan" | "fajar" | "sungai" | "kakbah" | "lampu" | "gua";

export type Story = {
  title: string;
  /** Satu kalimat untuk daftar kisah. */
  summary: string;
  category: StoryCategory;
  scene: SceneId;
  minutes: number;
  /** Kosong berarti untuk semua usia. */
  ages?: readonly AgeGroup[];
  parts: { text: string; source: Source }[];
  lesson: string;
  /** Berlaku juga bagi yang orang tuanya sudah wafat. */
  question: string;
};

export const STORIES: Record<string, Story> = {
  "yusuf-memaafkan": {
    title: "Nabi Yusuf memaafkan saudaranya",
    summary: "Dari dasar sumur sampai keluarga itu berkumpul lagi.",
    category: "nabi",
    scene: "sumur",
    minutes: 4,
    parts: [
      {
        text: "Yusuf a.s. bercerita kepada ayahnya tentang sebuah mimpi: sebelas bintang, matahari, dan bulan sujud kepadanya. Ayahnya, Nabi Yakub a.s., berpesan agar mimpi itu tidak diceritakan kepada saudara-saudaranya.",
        source: { quran: [12, 4, 5] },
      },
      {
        text: "Saudara-saudaranya memasukkan Yusuf ke dasar sumur. Petang harinya mereka pulang sambil menangis dan berkata bahwa Yusuf dimakan serigala. Nabi Yakub tidak percaya begitu saja. Beliau memilih bersabar dan memohon pertolongan kepada Allah.",
        source: { quran: [12, 15, 18] },
      },
      {
        text: "Kelak saudara-saudaranya datang ke Mesir dan masuk ke tempat Yusuf. Yusuf mengenali mereka, tetapi mereka tidak mengenalinya.",
        source: { quran: [12, 58, 58] },
      },
      {
        text: "Mereka sedang kesusahan dan meminta bahan makanan. Saat akhirnya tahu siapa Yusuf, mereka mengaku bersalah. Yusuf tidak mencela mereka. Beliau mendoakan agar Allah mengampuni mereka.",
        source: { quran: [12, 88, 92] },
      },
      {
        text: "Yusuf lalu meminta seluruh keluarganya dibawa kepadanya. Ketika mereka tiba, beliau merangkul kedua orang tuanya dan menaikkan keduanya ke singgasana. Mimpinya dahulu telah menjadi kenyataan.",
        source: { quran: [12, 99, 100] },
      },
    ],
    lesson:
      "Yusuf punya alasan untuk marah, dan saat itu ia juga punya kedudukan. Ia memilih memaafkan, lalu memuliakan orang tuanya.",
    question: "Adakah seseorang di keluargamu yang ingin kamu maafkan, atau yang ingin kamu mintai maaf?",
  },
  "sulaiman-dan-semut": {
    title: "Nabi Sulaiman dan semut",
    summary: "Seekor semut kecil membuat Nabi Sulaiman bersyukur.",
    category: "nabi",
    scene: "semut",
    minutes: 2,
    parts: [
      {
        text: "Nabi Sulaiman a.s. berjalan bersama pasukan yang besar sampai ke lembah semut. Seekor semut mengingatkan teman-temannya agar masuk ke sarang, supaya tidak terinjak tanpa sengaja.",
        source: { quran: [27, 17, 18] },
      },
      {
        text: "Nabi Sulaiman mendengar perkataan semut itu dan tersenyum. Beliau berdoa agar bisa tetap mensyukuri nikmat Allah, yang diberikan kepadanya dan kepada kedua orang tuanya.",
        source: { quran: [27, 19, 19] },
      },
    ],
    lesson:
      "Saat mendapat nikmat, Nabi Sulaiman juga mengingat nikmat yang diterima orang tuanya. Bersyukur bisa dimulai dari mengingat mereka.",
    question: "Kebaikan apa dari orang tuamu yang kamu syukuri hari ini?",
  },
  "musa-di-madyan": {
    title: "Nabi Musa menolong di Madyan",
    summary: "Menolong lebih dulu, tanpa meminta imbalan.",
    category: "nabi",
    scene: "oasis",
    minutes: 3,
    parts: [
      {
        text: "Nabi Musa a.s. tiba di sumber air negeri Madyan. Banyak orang sedang memberi minum ternak mereka. Di belakang, dua perempuan menahan ternaknya dan menunggu. Ayah mereka sudah lanjut usia, jadi merekalah yang bekerja.",
        source: { quran: [28, 22, 23] },
      },
      {
        text: "Nabi Musa memberi minum ternak kedua perempuan itu. Setelah itu beliau kembali ke tempat yang teduh dan berdoa, memohon kebaikan dari Allah.",
        source: { quran: [28, 24, 24] },
      },
      {
        text: "Tidak lama kemudian, salah seorang dari mereka datang dengan malu-malu. Ayahnya mengundang Nabi Musa untuk membalas kebaikannya. Setelah mendengar kisah Nabi Musa, sang ayah menenangkannya bahwa ia sudah selamat.",
        source: { quran: [28, 25, 25] },
      },
    ],
    lesson:
      "Kedua perempuan itu membantu pekerjaan ayahnya yang sudah tua. Nabi Musa melihat orang yang kesulitan, bertanya, lalu menolong.",
    question: "Pekerjaan apa di rumah atau di sekitarmu yang bisa kamu ringankan pekan ini?",
  },
  "ibrahim-dan-ayahnya": {
    title: "Nabi Ibrahim berbicara kepada ayahnya",
    summary: "Tetap lembut walau berbeda keyakinan.",
    category: "birrul-walidain",
    scene: "fajar",
    minutes: 3,
    ages: ["teen", "adult", "senior"],
    parts: [
      {
        text: "Ayah Nabi Ibrahim a.s. menyembah berhala. Nabi Ibrahim mengajaknya meninggalkan perbuatan itu. Setiap kali berbicara, beliau memulai dengan panggilan “Wahai ayahku”.",
        source: { quran: [19, 42, 45] },
      },
      {
        text: "Ayahnya menolak, bahkan mengancam dan menyuruhnya pergi.",
        source: { quran: [19, 46, 46] },
      },
      {
        text: "Nabi Ibrahim tidak membalas dengan kata-kata kasar. Beliau mendoakan keselamatan bagi ayahnya. Beliau juga tetap teguh menjauhi apa yang disembah selain Allah.",
        source: { quran: [19, 47, 48] },
      },
    ],
    lesson:
      "Berbeda pendapat dengan orang tua tidak menghapus kewajiban untuk berbicara dengan baik. Teguh dan lembut bisa berjalan bersama.",
    question: "Kalimat apa yang ingin kamu ucapkan dengan lebih lembut saat berbeda pendapat dengan keluargamu?",
  },
  "yahya-dan-isa": {
    title: "Dua nabi yang berbakti",
    summary: "Nabi Yahya dan Nabi Isa, tidak sombong kepada orang tua.",
    category: "birrul-walidain",
    scene: "fajar",
    minutes: 2,
    parts: [
      {
        text: "Nabi Yahya a.s. diberi hikmah sejak kanak-kanak. Allah menyebutnya penuh kasih sayang, bertakwa, dan sangat berbakti kepada kedua orang tuanya. Ia bukan orang yang sombong.",
        source: { quran: [19, 12, 14] },
      },
      {
        text: "Nabi Isa a.s. berbicara ketika masih bayi dalam ayunan. Di antara yang beliau sebutkan adalah perintah untuk berbakti kepada ibunya.",
        source: { quran: [19, 29, 32] },
      },
    ],
    lesson: "Kedua kisah ini menyebut berbakti kepada orang tua berdampingan dengan tidak sombong.",
    question: "Kapan kamu merasa paling sulit bersikap rendah hati kepada orang tua?",
  },
  "uwais-dan-ibunya": {
    title: "Uwais yang berbakti kepada ibunya",
    summary: "Orang sederhana yang dicari Umar bin Khattab.",
    category: "birrul-walidain",
    scene: "jalan",
    minutes: 5,
    parts: [
      {
        text: "Setiap kali rombongan dari Yaman datang, Umar bin Khattab r.a. mencari seorang bernama Uwais bin Amir. Rasulullah ﷺ pernah bercerita bahwa Uwais punya seorang ibu dan ia berbakti kepadanya. Beliau berpesan, jika bisa, mintalah Uwais memohonkan ampunan.\n\nUmar akhirnya bertemu Uwais dan meminta didoakan. Ketika Umar menawarkan surat untuk gubernur Kufah agar Uwais dimuliakan, ia menolak. Ia lebih suka berada di tengah orang-orang miskin.",
        source: { hadith: 3436 },
      },
    ],
    lesson:
      "Uwais tidak mencari nama. Rasulullah ﷺ menyebut baktinya kepada ibunya, dan orang seperti Umar pun meminta doanya.",
    question: "Kebaikan apa yang bisa kamu lakukan untuk keluargamu tanpa perlu diketahui orang lain?",
  },
  "sahabat-ayah-ibnu-umar": {
    title: "Memuliakan sahabat ayah",
    summary: "Cara Ibnu Umar menjaga hubungan baik ayahnya.",
    category: "birrul-walidain",
    scene: "jalan",
    minutes: 3,
    parts: [
      {
        text: "Dalam perjalanan ke Makkah, Abdullah bin Umar r.a. bertemu seorang Arab Badui. Ia memberi salam, lalu memberikan keledai tunggangannya dan surban yang ia pakai.\n\nTeman-temannya heran, sebab orang Badui biasanya sudah senang dengan pemberian yang sedikit. Ibnu Umar menjelaskan bahwa ayah orang itu adalah sahabat ayahnya, Umar bin Khattab r.a. Ia pernah mendengar Rasulullah ﷺ bersabda bahwa bakti yang paling baik adalah menyambung hubungan dengan keluarga orang yang dicintai ayahnya.",
        source: { hadith: 3493 },
      },
    ],
    lesson:
      "Berbakti tidak berhenti ketika orang tua sudah tiada. Menyapa dan membantu sahabat mereka juga termasuk bakti.",
    question: "Siapa sahabat atau kerabat orang tuamu yang ingin kamu sapa?",
  },
  "tiga-orang-di-gua": {
    title: "Tiga orang di dalam gua",
    summary: "Amal yang tulus, salah satunya bakti kepada orang tua.",
    category: "birrul-walidain",
    scene: "gua",
    minutes: 5,
    // Hadis lengkapnya menyebut godaan zina, jadi hanya untuk orang dewasa.
    ages: ["adult", "senior"],
    parts: [
      {
        text: "Rasulullah ﷺ bercerita tentang tiga orang yang berteduh di gua, lalu sebuah batu jatuh menutup pintunya. Mereka berdoa kepada Allah dengan menyebut amal terbaik masing-masing.\n\nOrang pertama biasa memberi minum susu kepada kedua orang tuanya yang sudah renta sebelum siapa pun di rumahnya. Suatu malam ia terlambat pulang dan keduanya sudah tidur. Ia tidak mau membangunkan mereka, dan menunggu sampai Subuh.\n\nOrang kedua meninggalkan perbuatan zina karena diingatkan untuk bertakwa. Orang ketiga menjaga upah pekerjanya dan mengembalikan semuanya, termasuk hasilnya yang sudah berkembang. Setiap kali satu orang berdoa, batu itu bergeser, sampai mereka bebas.",
        source: { hadith: 10417 },
      },
    ],
    lesson:
      "Ketiganya berbuat baik karena mengharap rida Allah, bukan pujian orang. Merawat orang tua yang sudah renta termasuk amal yang disebut di sana.",
    question: "Kebaikan apa yang pernah kamu lakukan dengan tulus dan ingin kamu ulangi?",
  },
  "ibu-dan-saudara-musa": {
    title: "Ibu dan saudara Nabi Musa",
    summary: "Keluarga yang saling menjaga di saat sulit.",
    category: "keluarga",
    scene: "sungai",
    minutes: 3,
    parts: [
      {
        text: "Allah mengilhamkan kepada ibu Nabi Musa a.s. agar menyusui bayinya. Bila khawatir akan keselamatannya, ia diperintahkan menghanyutkan bayi itu ke sungai. Allah berjanji akan mengembalikan Musa kepadanya.",
        source: { quran: [28, 7, 7] },
      },
      {
        text: "Bayi itu ditemukan keluarga Fir’aun. Istri Fir’aun meminta agar Musa tidak dibunuh, karena ia menyejukkan hatinya.",
        source: { quran: [28, 8, 9] },
      },
      {
        text: "Hati ibu Musa terasa kosong. Ia meminta saudara perempuan Musa mengikuti dari jauh. Ketika bayi itu tidak mau menyusu kepada siapa pun, saudaranya menawarkan sebuah keluarga yang bisa merawatnya.",
        source: { quran: [28, 10, 12] },
      },
      {
        text: "Dengan cara itu Musa kembali kepada ibunya. Hati ibunya senang dan tidak bersedih lagi, dan ia tahu bahwa janji Allah benar.",
        source: { quran: [28, 13, 13] },
      },
    ],
    lesson:
      "Seorang ibu bertawakal, dan saudara perempuan Musa ikut menjaganya dari jauh. Setiap anggota keluarga punya peran.",
    question: "Apa peran kecil yang bisa kamu ambil untuk menjaga keluargamu?",
  },
  "membangun-kakbah": {
    title: "Ayah dan anak membangun Ka’bah",
    summary: "Nabi Ibrahim dan Nabi Ismail bekerja sambil berdoa.",
    category: "keluarga",
    scene: "kakbah",
    minutes: 2,
    parts: [
      {
        text: "Nabi Ibrahim a.s. meninggikan pondasi Baitullah bersama putranya, Nabi Ismail a.s. Sambil bekerja, keduanya berdoa agar Allah menerima amal mereka.",
        source: { quran: [2, 127, 127] },
      },
      {
        text: "Mereka juga berdoa untuk anak cucu mereka, agar menjadi umat yang berserah diri kepada Allah.",
        source: { quran: [2, 128, 128] },
      },
    ],
    lesson:
      "Bekerja bersama bisa menjadi cara orang tua dan anak saling mendekat, dan doa untuk keluarga bisa diucapkan sambil bekerja.",
    question:
      "Pekerjaan apa yang ingin kamu lakukan bersama keluargamu, dan doa apa yang ingin kamu ucapkan untuk mereka?",
  },
  "nasihat-lukman": {
    title: "Nasihat Lukman kepada anaknya",
    summary: "Pesan seorang ayah tentang iman, salat, dan sopan santun.",
    category: "keluarga",
    scene: "lampu",
    minutes: 4,
    parts: [
      {
        text: "Lukman menasihati anaknya dengan panggilan “Wahai anakku”. Pesan pertamanya adalah jangan mempersekutukan Allah.",
        source: { quran: [31, 13, 13] },
      },
      {
        text: "Di antara nasihat itu, Allah memerintahkan manusia berbuat baik kepada kedua orang tuanya, dan mengingatkan betapa berat seorang ibu mengandung. Bila orang tua mengajak mempersekutukan Allah, ajakan itu tidak diikuti, tetapi keduanya tetap diperlakukan dengan baik.",
        source: { quran: [31, 14, 15] },
      },
      {
        text: "Lukman mengingatkan bahwa Allah mengetahui perbuatan sekecil biji sawi. Ia berpesan agar anaknya mendirikan salat, mengajak kepada kebaikan, dan bersabar.",
        source: { quran: [31, 16, 17] },
      },
      {
        text: "Terakhir, ia mengajarkan sopan santun: jangan memalingkan wajah karena sombong, jangan berjalan dengan angkuh, dan lunakkan suara.",
        source: { quran: [31, 18, 19] },
      },
    ],
    lesson:
      "Nasihat Lukman mencakup hal besar dan hal kecil, dari iman sampai cara berbicara, dan disampaikan dengan panggilan sayang.",
    question: "Nasihat orang tua atau gurumu yang mana yang paling kamu ingat?",
  },
  "tamu-rasulullah": {
    title: "Menjamu tamu Rasulullah",
    summary: "Satu keluarga Ansar yang mendahulukan tamunya.",
    category: "sahabat",
    scene: "lampu",
    minutes: 3,
    parts: [
      {
        text: "Seseorang yang sedang kesulitan datang kepada Nabi ﷺ. Di rumah istri-istri beliau hanya ada air. Beliau bertanya siapa yang mau menjamu orang itu, dan seorang laki-laki Ansar menyanggupinya.\n\nDi rumahnya hanya ada makanan untuk anak-anak. Ia dan istrinya menidurkan anak-anak, memadamkan lampu, dan berpura-pura ikut makan. Tamu mereka makan, sedangkan keduanya menahan lapar malam itu. Paginya Rasulullah ﷺ memberi kabar bahwa Allah menyukai perbuatan mereka kepada tamunya.",
        source: { hadith: 5911 },
      },
    ],
    lesson:
      "Mereka memberi dari yang sedikit, dan menjaga perasaan tamunya. Memuliakan orang lain tidak harus menunggu kaya.",
    question: "Apa yang bisa kamu bagi pekan ini, walaupun sedikit?",
  },
  "anas-menjaga-rahasia": {
    title: "Anas menjaga rahasia",
    summary: "Seorang anak yang dipercaya, dan ibu yang mendukungnya.",
    category: "sahabat",
    scene: "fajar",
    minutes: 2,
    parts: [
      {
        text: "Anas r.a. sedang bermain dengan anak-anak lain ketika Rasulullah ﷺ datang, memberi salam, dan memintanya mengerjakan suatu keperluan. Karena itu Anas terlambat pulang.\n\nIbunya bertanya kenapa ia terlambat. Anas menjawab jujur bahwa ia diutus Rasulullah ﷺ, dan keperluannya adalah rahasia. Ibunya tidak memaksa. Ia justru berpesan agar rahasia itu tidak diceritakan kepada siapa pun.",
        source: { hadith: 3502 },
      },
    ],
    lesson:
      "Anas jujur kepada ibunya dan menjaga amanah. Kalau ada rahasia yang membuatmu takut atau tidak nyaman, selalu ceritakan kepada orang tua atau orang dewasa yang kamu percaya.",
    question: "Kepercayaan apa yang sedang kamu jaga, dan kepada siapa kamu bisa bercerita saat bingung?",
  },
  "senyum-rasulullah": {
    title: "Senyum Rasulullah",
    summary: "Membalas sikap kasar dengan senyum dan pemberian.",
    category: "akhlak",
    scene: "oasis",
    minutes: 2,
    parts: [
      {
        text: "Anas r.a. berjalan bersama Rasulullah ﷺ. Seorang Badui mengejar beliau dan menarik selendangnya dengan keras sampai membekas di pundak, lalu meminta agar diberi harta.\n\nRasulullah ﷺ menoleh kepadanya sambil tersenyum, lalu memerintahkan agar ia diberi.",
        source: { hadith: 4940 },
      },
    ],
    lesson:
      "Sikap kasar orang lain tidak harus dibalas dengan sikap yang sama. Jika seseorang menyakitimu, kamu tetap boleh menjauh dan meminta tolong.",
    question: "Kapan terakhir kali kamu berhasil menahan marah, dan apa yang membantumu?",
  },
  "memudahkan-yang-kesulitan": {
    title: "Memudahkan orang yang kesulitan",
    summary: "Seorang pemberi pinjaman yang memaafkan orang yang berutang kepadanya.",
    category: "akhlak",
    scene: "jalan",
    minutes: 2,
    parts: [
      {
        text: "Rasulullah ﷺ bercerita tentang seorang laki-laki yang biasa memberi pinjaman. Ia berpesan kepada pembantunya agar memaafkan orang yang sedang kesulitan, dengan harapan Allah memaafkan mereka juga. Ketika ia meninggal, Allah memaafkannya.",
        source: { hadith: 3753 },
      },
    ],
    lesson: "Memaafkan dan memberi kelonggaran adalah kebaikan yang bisa dilakukan siapa saja, juga di dalam keluarga.",
    question: "Siapa yang bisa kamu beri kelonggaran atau kemudahan hari ini?",
  },
};

/** Kisah yang boleh dibaca kelompok usia ini. */
export function getStories(ageGroup: AgeGroup): [id: string, story: Story][] {
  return Object.entries(STORIES).filter(([, { ages }]) => !ages || ages.includes(ageGroup));
}

/** Kisah yang didahulukan, menurut keadaan keluarga lalu usia. */
const FIRST_STORY: Record<AgeGroup, string> = {
  under_13: "sulaiman-dan-semut",
  teen: "yusuf-memaafkan",
  adult: "uwais-dan-ibunya",
  senior: "nasihat-lukman",
};

/** Kisah untuk kartu utama: yang disarankan jika belum dibaca, lalu kisah lain yang belum dibaca. */
export function getFeaturedStory(
  ageGroup: AgeGroup,
  familyContext: FamilyContext,
  readIds: ReadonlySet<string>,
): string {
  const first = familyContext === "passed" ? "sahabat-ayah-ibnu-umar" : FIRST_STORY[ageGroup];
  const ids = [first, ...getStories(ageGroup).map(([id]) => id)];
  return ids.find((id) => !readIds.has(id)) ?? first;
}
