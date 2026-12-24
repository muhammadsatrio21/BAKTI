import { BookOpen, HeartHandshake, MapPinned, MessagesSquare, type LucideIcon } from "lucide-react";
import type { VerseKey } from "../doa/verses";

type Step = {
  title: string;
  body: string;
  points?: string[];
  /** Hanya tampil untuk pengguna dengan pilihan konten Islami. */
  verse?: VerseKey;
};

export type Lesson = {
  title: string;
  category: Category;
  minutes: number;
  steps: Step[];
  source?: { label: string; href: string };
};

export const CATEGORIES = {
  adab: { label: "Adab & Akhlak", Icon: BookOpen },
  komunikasi: { label: "Komunikasi", Icon: MessagesSquare },
  merawat: { label: "Merawat Orang Tua", Icon: HeartHandshake },
  jauh: { label: "Bakti dari Jauh", Icon: MapPinned },
} as const satisfies Record<string, { label: string; Icon: LucideIcon }>;

export type Category = keyof typeof CATEGORIES;

/**
 * Isi Bhakti Academy. Kunci menjadi alamat halaman dan disimpan di lesson_progress,
 * jadi jangan diganti setelah dipakai. Hanya huruf kecil dan tanda hubung.
 * Materi ditulis sendiri dalam bahasa sederhana. `source` menunjuk rujukan saran perawatannya.
 */
export const LESSONS: Record<string, Lesson> = {
  "adab-sehari-hari": {
    title: "Adab kecil sehari-hari",
    category: "adab",
    minutes: 4,
    steps: [
      {
        title: "Mulai dari hal kecil",
        body: "Berbakti tidak harus menunggu hal besar. Menjawab saat dipanggil, menyapa saat pulang, dan pamit saat pergi sudah membuat orang tua merasa dihargai.",
        verse: "17:24",
      },
      {
        title: "Dengarkan sampai selesai",
        body: "Letakkan HP, hadapkan badan, dan biarkan mereka menyelesaikan kalimatnya. Cerita yang diulang pun tetap layak didengar.",
      },
      {
        title: "Saat tidak setuju",
        body: "Kamu boleh punya pendapat berbeda. Sampaikan dengan suara yang tenang.",
        points: [
          "Tunggu sampai emosimu reda.",
          "Mulai dengan hal yang kamu pahami dari pendapat mereka.",
          "Jelaskan alasanmu, lalu tanyakan pendapat mereka.",
        ],
      },
      {
        title: "Coba hari ini",
        body: "Pilih satu kebiasaan: menjawab panggilan pertama, mengucapkan terima kasih, atau pamit dengan tatap muka. Lakukan sekali saja hari ini.",
      },
    ],
  },
  "meminta-maaf": {
    title: "Meminta maaf dengan tulus",
    category: "adab",
    minutes: 3,
    steps: [
      {
        title: "Sebut kesalahannya",
        body: "“Maaf, tadi aku membentak Ibu” terasa lebih tulus daripada “maaf ya kalau ada salah”.",
      },
      {
        title: "Tanpa kata “tapi”",
        body: "Alasan setelah permintaan maaf sering terdengar seperti pembelaan. Kalau perlu menjelaskan, lakukan di waktu lain.",
      },
      {
        title: "Perbaiki dengan tindakan",
        body: "Tanyakan apa yang bisa kamu lakukan. Beri orang tua waktu jika mereka belum siap bicara.",
      },
    ],
  },
  "mengenang-orang-tua": {
    title: "Tetap berbakti setelah mereka tiada",
    category: "adab",
    minutes: 3,
    steps: [
      {
        title: "Rindu itu wajar",
        body: "Tidak ada batas waktu untuk merasa kehilangan. Ceritakan perasaanmu kepada orang yang kamu percaya.",
      },
      {
        title: "Kenang kebaikannya",
        body: "Tulis satu nasihat atau kebiasaan baik mereka yang ingin kamu teruskan.",
        verse: "14:41",
      },
      {
        title: "Jaga hubungan keluarga",
        body: "Hubungi saudara atau sahabat orang tuamu. Menyambung kabar membuat kenangan baik mereka tetap hidup.",
      },
    ],
  },
  "memahami-kebutuhan": {
    title: "Memahami kebutuhan orang tua",
    category: "komunikasi",
    minutes: 5,
    source: {
      label: "National Institute on Aging: Does an older adult in your life need help?",
      href: "https://www.nia.nih.gov/health/caregiving/does-older-adult-your-life-need-help",
    },
    steps: [
      {
        title: "Kebutuhan tidak selalu diucapkan",
        body: "Banyak orang tua tidak ingin merepotkan anaknya. Karena itu, perubahan kecil sering lebih jujur daripada jawaban “tidak apa-apa”.",
      },
      {
        title: "Perhatikan perubahan",
        body: "Beberapa hal yang layak diperhatikan:",
        points: [
          "Makan lebih sedikit atau berat badan turun.",
          "Rumah atau diri kurang terurus dari biasanya.",
          "Lebih murung atau menarik diri.",
          "Pernah jatuh atau sering lupa minum obat.",
        ],
      },
      {
        title: "Tanyakan tanpa menyalahkan",
        body: "Mulai dari yang kamu lihat: “Bapak kelihatan capek minggu ini. Ada yang bisa aku bantu?” Hindari kalimat yang membuat mereka merasa diperiksa.",
      },
      {
        title: "Hormati keinginan mereka",
        body: "Tawarkan pilihan, bukan keputusan. Mereka tetap berhak menentukan hidupnya sendiri selama aman.",
      },
      {
        title: "Kapan mencari bantuan",
        body: "Kalau perubahannya mendadak atau membuatmu khawatir, ajak orang tua bertemu dokter atau tenaga kesehatan. Jika kamu masih anak atau remaja, ceritakan dulu kepada orang dewasa di rumah.",
      },
    ],
  },
  "berbicara-dengan-sabar": {
    title: "Berbicara dengan jelas dan sabar",
    category: "komunikasi",
    minutes: 4,
    source: {
      label: "National Institute on Aging: Talking with your older patients",
      href: "https://www.nia.nih.gov/health/health-care-professionals-information/talking-your-older-patients",
    },
    steps: [
      {
        title: "Siapkan suasananya",
        body: "Kecilkan televisi, duduk berhadapan, dan pastikan wajahmu terlihat. Ini membantu orang tua yang pendengarannya berkurang.",
      },
      {
        title: "Jelas, bukan keras",
        body: "Gunakan suara biasa dan kalimat pendek. Berteriak justru membuat kata-kata sulit dipahami.",
      },
      {
        title: "Beri waktu menjawab",
        body: "Jangan memotong atau melengkapi kalimat mereka. Jeda beberapa detik itu wajar.",
      },
      {
        title: "Tutup dengan satu pertanyaan",
        body: "Tanyakan “Ada lagi yang ingin diceritakan?” Hal yang penting sering baru muncul di akhir.",
      },
    ],
  },
  "rumah-yang-aman": {
    title: "Membuat rumah lebih aman",
    category: "merawat",
    minutes: 5,
    source: {
      label: "MedlinePlus: Preventing falls",
      href: "https://medlineplus.gov/ency/patientinstructions/000052.htm",
    },
    steps: [
      {
        title: "Lihat lantainya",
        body: "Rapikan kabel dan barang di jalur yang sering dilewati. Lepas keset atau karpet kecil yang mudah bergeser.",
      },
      {
        title: "Terangi jalan malam",
        body: "Pasang lampu kecil dari kamar tidur sampai kamar mandi. Banyak orang tua bangun di malam hari.",
      },
      {
        title: "Kamar mandi",
        body: "Gunakan alas anti selip dan, jika bisa, pasang pegangan di dekat kloset serta tempat mandi. Minta bantuan orang dewasa atau tukang untuk memasangnya.",
      },
      {
        title: "Barang yang sering dipakai",
        body: "Simpan di tempat yang mudah dijangkau agar mereka tidak perlu naik kursi.",
      },
      {
        title: "Kalau pernah jatuh",
        body: "Beri tahu dokter walaupun tidak terluka. Penyebabnya bisa berasal dari obat, penglihatan, atau tekanan darah.",
      },
    ],
  },
  "membantu-jadwal-obat": {
    title: "Membantu jadwal obat",
    category: "merawat",
    minutes: 4,
    source: {
      label: "National Institute on Aging: Taking medicines safely as you age",
      href: "https://www.nia.nih.gov/health/medicines-and-medication-management/taking-medicines-safely-you-age",
    },
    steps: [
      {
        title: "Buat daftar obat",
        body: "Tulis nama obat, dosis, jam minum, dan kegunaannya sesuai resep. Bawa daftar ini setiap kali kontrol.",
      },
      {
        title: "Kaitkan dengan kebiasaan",
        body: "Obat lebih mudah diingat bila diminum bersama kegiatan rutin, misalnya sesudah sarapan. Ikuti aturan pada resep.",
      },
      {
        title: "Kotak obat dan cahaya",
        body: "Kotak obat harian membantu melihat apakah obat sudah diminum. Siapkan di tempat yang terang agar tidak salah ambil.",
      },
      {
        title: "Yang perlu dihindari",
        body: "Keputusan tentang obat ada pada dokter atau apoteker.",
        points: [
          "Jangan menghentikan atau mengubah dosis sendiri.",
          "Jangan menggandakan dosis jika ada yang terlewat. Tanyakan dulu.",
          "Jangan memakai obat yang sudah kedaluwarsa.",
        ],
      },
    ],
  },
  "hadir-dari-jauh": {
    title: "Hadir walau berjauhan",
    category: "jauh",
    minutes: 4,
    source: {
      label: "National Institute on Aging: What is long-distance caregiving?",
      href: "https://www.nia.nih.gov/health/long-distance-caregiving/what-long-distance-caregiving",
    },
    steps: [
      {
        title: "Tentukan jam menelepon",
        body: "Jadwal yang tetap memberi orang tua sesuatu untuk ditunggu. Lima menit yang rutin lebih terasa daripada satu jam yang jarang.",
      },
      {
        title: "Tanyakan yang benar-benar membantu",
        body: "Dari jauh pun kamu bisa mengurus tagihan, memesan kebutuhan, atau mencarikan informasi.",
      },
      {
        title: "Simpan kontak penting",
        body: "Catat nomor tetangga, saudara terdekat, dan puskesmas. Bagikan kepada saudaramu supaya semua tahu harus menghubungi siapa.",
      },
      {
        title: "Dukung yang mendampingi",
        body: "Jika ada saudara yang merawat setiap hari, tanyakan kabarnya dan tawarkan waktu istirahat saat kamu pulang.",
      },
    ],
  },
  "saat-pulang-berkunjung": {
    title: "Mengisi waktu saat pulang",
    category: "jauh",
    minutes: 3,
    source: {
      label: "National Institute on Aging: What is long-distance caregiving?",
      href: "https://www.nia.nih.gov/health/long-distance-caregiving/what-long-distance-caregiving",
    },
    steps: [
      {
        title: "Tanyakan sebelum berangkat",
        body: "Tanyakan apa yang paling mereka butuhkan, lalu pilih satu atau dua hal yang realistis untuk diselesaikan.",
      },
      {
        title: "Sisakan waktu bersama",
        body: "Jangan habiskan kunjungan hanya untuk urusan. Memasak, berjalan sore, atau melihat foto lama sama berharganya.",
      },
      {
        title: "Sebelum kembali",
        body: "Sepakati kapan akan menelepon dan berkunjung lagi, lalu simpan di Jadwal Kunjungan.",
      },
    ],
  },
};

/** Persentase langkah yang sudah dibuka. 100 hanya jika pelajaran ditandai selesai. */
export function getLessonPercent(lesson: Lesson, progress?: { step: number; completed_at: string | null }): number {
  if (!progress) return 0;
  if (progress.completed_at) return 100;
  return Math.min(95, Math.round((progress.step / lesson.steps.length) * 100));
}
