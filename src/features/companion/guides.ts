/**
 * Pertanyaan pilihan beserta jawaban yang ditulis BHAKTI, bukan AI.
 * Dipakai akun anak, dan saat AI belum tersedia. Jangan menulis ayat atau hadis di sini;
 * arahkan ke halaman yang sumbernya sudah diperiksa lewat `refs`.
 */

export const COMPANION_TOPICS = {
  bakti: { label: "Berbakti kepada orang tua" },
  keluarga: { label: "Komunikasi dalam keluarga" },
  maaf: { label: "Meminta maaf" },
  lisan: { label: "Menjaga lisan" },
  adab: { label: "Adab berbicara" },
  pendapat: { label: "Berbeda pendapat" },
  doa: { label: "Doa" },
  akhlak: { label: "Akhlak sehari-hari" },
  refleksi: { label: "Refleksi diri" },
} as const;

export type CompanionTopic = keyof typeof COMPANION_TOPICS;

export type Guide = {
  topic: CompanionTopic;
  question: string;
  answer: string;
  /** Versi yang lebih pendek untuk anak. Pertanyaan tanpa versi ini tidak tampil di akun anak. */
  child?: { question?: string; answer: string };
  /** Id halaman dari refs.ts. */
  refs: string[];
  isIslamic?: boolean;
};

export const GUIDES: Record<string, Guide> = {
  "maaf-ibu": {
    topic: "maaf",
    question: "Bagaimana cara meminta maaf kepada Ibu?",
    answer:
      "Mulailah saat kalian berdua sudah tenang.\n\n- Sebutkan kesalahanmu dengan jelas, tanpa kata “tapi”.\n- Akui apa yang mungkin Ibu rasakan.\n- Katakan apa yang akan kamu ubah.\n- Beri waktu. Ibu tidak harus langsung menjawab.\n\nContohnya: “Bu, maaf tadi aku membentak. Ibu pasti sedih. Lain kali aku akan diam dulu kalau sedang kesal.”",
    child: {
      answer:
        "Tunggu sampai kamu tenang, lalu datangi Ibu.\n\n- Katakan apa yang salah.\n- Ucapkan maaf dengan tulus.\n- Ceritakan apa yang akan kamu lakukan lain kali.\n\nContohnya: “Bu, maaf tadi aku berteriak. Lain kali aku bicara pelan.”",
    },
    refs: ["pelajaran-meminta-maaf", "surat"],
  },
  "komunikasi-ayah": {
    topic: "keluarga",
    question: "Bagaimana menjaga komunikasi dengan Ayah?",
    answer:
      "Tidak semua ayah terbiasa mengobrol panjang, jadi mulailah dari hal kecil yang rutin.\n\n- Ajak bicara sambil mengerjakan sesuatu bersama, misalnya mencuci motor.\n- Tanyakan pengalamannya, bukan hanya kabarnya.\n- Ceritakan juga harimu, walaupun singkat.\n- Jika berjauhan, tentukan waktu tetap untuk menelepon.",
    child: {
      question: "Bagaimana mengajak Ayah mengobrol?",
      answer:
        "Pilih waktu saat Ayah sedang santai.\n\n- Ceritakan satu hal seru hari ini.\n- Tanyakan, “Waktu Ayah kecil, suka main apa?”\n- Ajak Ayah melakukan sesuatu bersama.",
    },
    refs: ["pelajaran-adab-sehari-hari", "pelajaran-hadir-dari-jauh"],
  },
  "bakti-pesantren": {
    topic: "bakti",
    question: "Bagaimana berbakti dari pesantren?",
    answer:
      "Jarak tidak menghalangi bakti. Beberapa hal yang bisa kamu lakukan:\n\n- Belajar dengan sungguh-sungguh dan jaga kesehatanmu.\n- Pakai jatah telepon untuk mendengarkan, bukan hanya meminta kiriman.\n- Doakan orang tua setiap hari.\n- Tulis surat dan berikan saat kalian bertemu.\n- Saat pulang, bantu pekerjaan rumah tanpa menunggu disuruh.",
    refs: ["pelajaran-hadir-dari-jauh", "pelajaran-saat-pulang-berkunjung", "surat"],
  },
  "bakti-kecil": {
    topic: "bakti",
    question: "Apa bakti kecil yang bisa kulakukan hari ini?",
    answer:
      "Pilih satu saja, lalu lakukan dengan tulus.\n\n- Rapikan satu bagian rumah tanpa diminta.\n- Tanyakan kabar dan dengarkan sampai selesai.\n- Ucapkan terima kasih untuk hal yang jarang disebut.\n- Bantu satu urusan yang sering ditunda orang tuamu.",
    child: {
      answer:
        "Pilih satu, ya.\n\n- Rapikan mainan atau tempat tidurmu.\n- Bawakan minum untuk Ayah atau Ibu.\n- Jawab saat dipanggil.\n- Ucapkan terima kasih sebelum tidur.",
    },
    refs: ["pelajaran-adab-sehari-hari"],
  },
  "lisan-marah": {
    topic: "lisan",
    question: "Bagaimana menahan kata-kata saat marah?",
    answer:
      "Kata yang keluar saat marah sulit ditarik kembali. Coba langkah ini:\n\n- Berhenti bicara dan tarik napas beberapa kali.\n- Katakan, “Aku butuh waktu sebentar,” lalu menjauh dengan sopan.\n- Kembali saat sudah tenang, dan bicarakan masalahnya, bukan orangnya.\n- Ganti “Kamu selalu...” dengan “Aku merasa...”.",
    child: {
      question: "Apa yang kulakukan saat ingin marah?",
      answer:
        "Marah itu boleh, menyakiti dengan kata-kata jangan.\n\n- Diam dulu dan tarik napas pelan-pelan.\n- Minum air atau duduk sebentar.\n- Setelah tenang, katakan, “Aku kesal karena ...”",
    },
    refs: ["pelajaran-berbicara-dengan-sabar", "jurnal"],
  },
  "adab-menyela": {
    topic: "adab",
    question: "Bagaimana berbicara sopan saat orang tua sedang sibuk?",
    answer:
      "Lihat dulu keadaannya. Jika tidak mendesak, tunggu sampai ada jeda.\n\n- Awali dengan, “Maaf mengganggu, boleh bicara sebentar?”\n- Sampaikan intinya dengan singkat.\n- Jika belum bisa sekarang, tanyakan kapan waktu yang pas.",
    child: {
      question: "Bagaimana memanggil Ibu yang sedang sibuk?",
      answer:
        "Datangi Ibu, jangan berteriak dari jauh.\n\n- Katakan, “Permisi, Bu, boleh aku bicara?”\n- Tunggu sampai Ibu menjawab.\n- Kalau darurat, langsung beri tahu, ya.",
    },
    refs: ["pelajaran-adab-sehari-hari"],
  },
  "beda-pendapat": {
    topic: "pendapat",
    question: "Bagaimana menyampaikan pendapat yang berbeda dengan orang tua?",
    answer:
      "Berbeda pendapat tidak sama dengan melawan. Yang penting caranya.\n\n- Dengarkan alasan mereka sampai selesai.\n- Ulangi yang kamu pahami, supaya mereka merasa didengar.\n- Sampaikan alasanmu dengan tenang, beserta jalan tengahnya.\n- Jika belum sepakat, minta waktu untuk membicarakannya lagi.\n\nKamu tidak harus menuruti hal yang membahayakanmu. Untuk itu, ceritakan kepada orang dewasa lain yang kamu percaya.",
    child: {
      question: "Bolehkah aku tidak setuju dengan Ayah atau Ibu?",
      answer:
        "Boleh, asal disampaikan dengan sopan.\n\n- Dengarkan dulu sampai selesai.\n- Katakan, “Menurutku ..., karena ...”\n- Bicara pelan.\n\nKalau ada yang menyuruhmu melakukan hal berbahaya, kamu boleh menolak. Ceritakan kepada orang dewasa yang kamu percaya.",
    },
    refs: ["pelajaran-adab-sehari-hari", "pelajaran-berbicara-dengan-sabar"],
  },
  "biasa-mendoakan": {
    topic: "doa",
    question: "Bagaimana membiasakan diri mendoakan orang tua?",
    answer:
      "Tempelkan doa pada hal yang sudah rutin kamu lakukan, misalnya setelah salat.\n\n- Mulai dari satu doa pendek yang kamu pahami artinya.\n- Tambahkan permohonan dengan bahasamu sendiri.\n- Pasang pengingat jika sering lupa.\n\nTeks doa yang sumbernya jelas ada di halaman Doa.",
    child: {
      question: "Kapan aku bisa mendoakan Ayah dan Ibu?",
      answer:
        "Kapan saja. Supaya tidak lupa, lakukan setelah salat atau sebelum tidur.\n\nKamu boleh berdoa dengan bahasamu sendiri. Teks doanya ada di halaman Doa.",
    },
    refs: ["doa-orang-tua"],
    isIslamic: true,
  },
  "jujur-salah": {
    topic: "akhlak",
    question: "Bagaimana berani jujur setelah berbuat salah?",
    answer:
      "Takut dimarahi itu wajar. Kejujuran tetap membuat masalah lebih cepat selesai.\n\n- Ceritakan secepatnya, sebelum mereka tahu dari orang lain.\n- Sampaikan apa adanya, tanpa menyalahkan orang lain.\n- Tawarkan cara memperbaikinya.\n- Terima akibatnya dengan lapang.",
    child: {
      answer:
        "Semua orang pernah salah. Orang yang berani jujur itu hebat.\n\n- Katakan apa yang terjadi.\n- Ucapkan maaf.\n- Bantu memperbaikinya.",
    },
    refs: ["pelajaran-meminta-maaf"],
  },
  "refleksi-malam": {
    topic: "refleksi",
    question: "Apa pertanyaan sederhana untuk refleksi sebelum tidur?",
    answer:
      "Cukup tiga pertanyaan, jawab sejujurnya:\n\n- Kebaikan apa yang kulakukan untuk keluargaku hari ini?\n- Kata atau sikap apa yang ingin kuperbaiki?\n- Siapa yang ingin kuucapkan terima kasih besok?\n\nKamu bisa menulisnya di Jurnal. Hanya kamu yang bisa membacanya.",
    child: {
      question: "Apa yang bisa kuingat sebelum tidur?",
      answer:
        "Coba jawab tiga hal ini:\n\n- Hal baik apa yang kulakukan hari ini?\n- Apa yang ingin kuperbaiki besok?\n- Kepada siapa aku ingin berterima kasih?",
    },
    refs: ["jurnal"],
  },
};

export type GuideItem = { id: string; topic: CompanionTopic; question: string; answer: string; refs: string[] };

export function getGuides({ isChild, isIslamic }: { isChild: boolean; isIslamic: boolean }): GuideItem[] {
  return Object.entries(GUIDES)
    .filter(([, guide]) => (isIslamic || !guide.isIslamic) && (!isChild || guide.child))
    .map(([id, { topic, question, answer, child, refs }]) => ({
      id,
      topic,
      question: (isChild && child?.question) || question,
      answer: isChild && child ? child.answer : answer,
      // Halaman untuk orang dewasa tidak disarankan kepada anak.
      refs: isChild
        ? refs.filter(
            (ref) =>
              ref.startsWith("doa-") ||
              ref === "pelajaran-adab-sehari-hari" ||
              ref === "pelajaran-meminta-maaf" ||
              ref === "surat" ||
              ref === "jurnal",
          )
        : refs,
    }));
}
