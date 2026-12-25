import type { Metadata } from "next";
import { LegalDocument, OperatorContact, type LegalSection } from "@/components/legal/LegalDocument";
import { LEGAL_PATHS } from "@/lib/auth/legal";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: "Aturan memakai BHAKTI untuk pengguna, orang tua, dan wali.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "pengguna",
    title: "Siapa yang boleh memakai",
    body: (
      <>
        <p>Pengguna berusia 18 tahun ke atas bisa mendaftar sendiri.</p>
        <p>
          Pengguna di bawah 18 tahun memerlukan persetujuan orang tua atau wali. Wali menyetujui dari akunnya sendiri dan
          bertanggung jawab mendampingi anak selama memakai BHAKTI.
        </p>
        <p>Isilah usia dan hubungan wali dengan jujur, karena perlindungan untuk anak bergantung pada data itu.</p>
      </>
    ),
  },
  {
    id: "akun",
    title: "Akunmu",
    body: (
      <ul>
        <li>Pakai email milikmu yang masih bisa dibuka. Tautan untuk mengatur ulang kata sandi hanya dikirim ke sana.</li>
        <li>Jangan membagikan kata sandi. Beri tahu kami jika ada orang lain yang memakai akunmu.</li>
        <li>Kamu bisa berhenti kapan saja dengan menghapus akun di Pengaturan.</li>
      </ul>
    ),
  },
  {
    id: "poin",
    title: "XP, level, dan badge",
    body: (
      <p>
        XP, level, dan badge adalah penyemangat. Semuanya tidak bernilai uang, tidak bisa ditukar, dan bukan ukuran bakti
        atau kasih sayang seseorang kepada orang tuanya.
      </p>
    ),
  },
  {
    id: "kesehatan",
    title: "Pengingat obat dan kesehatan",
    body: (
      <>
        <p>
          Bhakti Care membantu mengingat, tetapi bukan layanan kesehatan. Pengingat bisa terlambat atau tidak muncul, misalnya
          saat HP mati atau tidak ada internet. Jangan menjadikannya satu-satunya pengingat untuk obat yang penting.
        </p>
        <p>
          Ikuti petunjuk dokter dan apoteker untuk obat, dosis, dan jadwal kontrol. Dalam keadaan darurat, hubungi 119 atau
          datangi rumah sakit terdekat.
        </p>
      </>
    ),
  },
  {
    id: "ai",
    title: "Sahabat Bhakti AI",
    body: (
      <p>
        Jawabannya dibuat oleh AI dan bisa keliru. Jangan menjadikannya pengganti dokter, psikolog, ahli hukum, atau ulama.
        Jika kamu atau orang lain dalam bahaya, segera hubungi orang dewasa yang kamu percaya atau layanan darurat.
      </p>
    ),
  },
  {
    id: "pesanan",
    title: "Kelas dan Sedekah",
    body: (
      <>
        <p>
          Kelas dan program sedekah diadakan oleh penyelenggara yang namanya tertulis di halaman program. Hanya pengguna
          berusia 18 tahun ke atas yang bisa memesan.
        </p>
        <p>
          Pesanan yang bertanda simulasi hanya percobaan, jadi jangan mentransfer uang untuk pesanan itu. Pada pesanan
          sungguhan, pembayaran baru dinyatakan berhasil setelah uang yang masuk dicocokkan.
        </p>
        <p>
          Untuk pembatalan atau pengembalian dana, hubungi kami lewat email. Kami meneruskannya kepada penyelenggara program.
        </p>
      </>
    ),
  },
  {
    id: "ibadah",
    title: "Jadwal salat dan materi agama",
    body: (
      <p>
        Jadwal salat dihitung dari kota pilihanmu dan bisa berbeda beberapa menit dari jadwal resmi. Jika berbeda, ikuti
        jadwal resmi di daerahmu. Ayat ditampilkan beserta sumbernya. Untuk persoalan hukum agama, bertanyalah kepada guru
        atau ulama yang kamu percaya.
      </p>
    ),
  },
  {
    id: "catatan",
    title: "Tulisan, foto, dan rekamanmu",
    body: (
      <>
        <p>
          Semua yang kamu simpan tetap milikmu. Kami menyimpan dan menampilkannya hanya untuk menjalankan BHAKTI, seperti dijelaskan di
          Kebijakan Privasi.
        </p>
        <p>Mintalah izin sebelum menyimpan tulisan, foto, atau suara orang lain, termasuk orang tuamu.</p>
      </>
    ),
  },
  {
    id: "larangan",
    title: "Yang tidak boleh dilakukan",
    body: (
      <ul>
        <li>Memakai akun orang lain atau mengaku sebagai wali seorang anak padahal bukan.</li>
        <li>Mencoba membuka data pengguna lain, merusak, atau membebani layanan.</li>
        <li>Memakai BHAKTI untuk merundung, mengancam, atau melanggar hukum.</li>
      </ul>
    ),
  },
  {
    id: "layanan",
    title: "Perubahan dan gangguan layanan",
    body: (
      <>
        <p>
          BHAKTI bisa dipakai gratis, selain kelas dan sedekah yang kamu pilih sendiri, dan masih dikembangkan. Fitur bisa berubah, dan layanan kadang terganggu. Simpan salinan
          catatan yang sangat penting bagimu di tempat lain.
        </p>
        <p>
          Kami bisa membatasi atau menutup akun yang melanggar aturan di atas. Jika BHAKTI berhenti beroperasi, kami
          memberi tahu pengguna lebih dulu selama hal itu memungkinkan.
        </p>
      </>
    ),
  },
  {
    id: "tanggung-jawab",
    title: "Batas tanggung jawab",
    body: (
      <p>
        Kami berusaha menjaga BHAKTI tetap aman dan benar, tetapi tidak bisa menjamin layanan selalu tersedia atau bebas dari
        kesalahan. Sejauh diizinkan hukum, kami tidak menanggung kerugian yang timbul karena mengandalkan pengingat, jadwal,
        atau materi di aplikasi. Ketentuan ini tidak mengurangi hakmu menurut undang-undang.
      </p>
    ),
  },
  {
    id: "hukum",
    title: "Hukum yang berlaku",
    body: (
      <p>
        Ketentuan ini mengikuti hukum Republik Indonesia. Jika ada perselisihan, kita selesaikan dulu dengan musyawarah
        sebelum menempuh jalur hukum.
      </p>
    ),
  },
  {
    id: "perubahan",
    title: "Jika ketentuan ini berubah",
    body: (
      <p>
        Versi terbaru selalu ada di halaman ini beserta tanggalnya. Perubahan penting kami beri tahukan lewat aplikasi atau
        email sebelum berlaku. Jika tidak setuju, kamu bisa menghapus akunmu.
      </p>
    ),
  },
  {
    id: "kontak",
    title: "Pengelola dan kontak",
    body: <OperatorContact />,
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Syarat & Ketentuan"
      intro="Dengan membuat akun, kamu menyetujui ketentuan berikut. Untuk pengguna anak, orang tua atau wali yang membaca dan menyetujuinya."
      sections={SECTIONS}
      related={{ href: LEGAL_PATHS.privacy, label: "Kebijakan Privasi" }}
    />
  );
}
