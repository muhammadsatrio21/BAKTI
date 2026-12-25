import type { Metadata } from "next";
import { LegalDocument, OperatorContact, type LegalSection } from "@/components/legal/LegalDocument";
import { LEGAL_OPERATOR, LEGAL_PATHS } from "@/lib/auth/legal";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Data apa yang disimpan BHAKTI, untuk apa, siapa yang bisa melihatnya, dan cara menghapusnya.",
};

/** Isinya harus sesuai dengan data yang benar-benar disimpan. Perbarui bersama perubahan di supabase/migrations. */
const SECTIONS: LegalSection[] = [
  {
    id: "ringkasan",
    title: "Ringkasnya",
    body: (
      <ul>
        <li>Kami hanya menyimpan data yang dibutuhkan supaya BHAKTI berfungsi.</li>
        <li>Tidak ada iklan, tidak ada pelacak iklan, dan datamu tidak dijual.</li>
        <li>Pengguna di bawah 18 tahun baru bisa memakai BHAKTI setelah disetujui orang tua atau wali.</li>
        <li>Kamu bisa menghapus akun beserta datanya kapan saja di Pengaturan.</li>
      </ul>
    ),
  },
  {
    id: "pengelola",
    title: "Siapa pengelolanya",
    body: <OperatorContact />,
  },
  {
    id: "data",
    title: "Data yang kami simpan",
    body: (
      <>
        <ul>
          <li>
            <strong>Akun:</strong> nama lengkap, email, dan kata sandi. Kata sandi disimpan dalam bentuk teracak, jadi kami
            tidak bisa membacanya.
          </li>
          <li>
            <strong>Profil:</strong> kelompok usia, peran, tujuan, nama tampilan, avatar, pilihan konten universal atau Islami,
            kondisi keluarga (misalnya tinggal berjauhan atau orang tua sudah wafat), kota, metode jadwal salat, dan
            pengaturan tampilan.
          </li>
          <li>
            <strong>Kegiatan:</strong> misi, XP, tantangan 30 hari, kebiasaan, kemajuan belajar, kisah yang dibaca, catatan
            Ramadan, dan catatan kebaikan.
          </li>
          <li>
            <strong>Al-Qur&apos;an dan tasbih, jika kamu memakainya:</strong> ayat terakhir yang dibaca di setiap surah beserta
            waktunya, ayat yang ditandai, pengaturan tampilan, serta hitungan tasbih terakhir dan targetnya.
          </li>
          <li>
            <strong>Tulisan dan kenangan, jika kamu membuatnya:</strong> jurnal beserta suasana hati, surat, kapsul waktu, serta
            catatan, foto, dan rekaman suara di Ruang Kenangan. Data lokasi pada foto dibuang sebelum diunggah.
          </li>
          <li>
            <strong>Ruang Keluarga, jika kamu bergabung:</strong> keanggotaan, agenda, target bersama, dan pesan apresiasi.
          </li>
          <li>
            <strong>Sahabat Bhakti AI, jika kamu memakainya:</strong> persetujuanmu dan waktu pemakaian. Isi percakapan hanya
            disimpan jika kamu menyalakan riwayat.
          </li>
          <li>
            <strong>Kelas dan Sedekah, jika kamu memesan:</strong> pilihan, jumlah, niat beserta nama yang kamu tulis, metode
            dan status pembayaran, serta gambar bukti pembayaran.
          </li>
          <li>
            <strong>Bhakti Care, jika kamu mengisinya:</strong> pengingat obat, kontrol, kunjungan, dan doa, tanda sudah
            dilakukan, nomor telepon keluarga, dan catatan perhatian.
          </li>
          <li>
            <strong>Notifikasi, jika kamu menyalakannya:</strong> alamat notifikasi dan kunci enkripsi perangkatmu. Keduanya
            terhapus saat kamu mematikan notifikasi, keluar dari akun, atau menghapus akun. Catatan waktu kiriman disimpan
            sekitar 7 hari.
          </li>
          <li>
            <strong>Hubungan wali:</strong> akun wali yang terhubung serta riwayat persetujuannya.
          </li>
          <li>
            <strong>Data teknis:</strong> catatan server seperti alamat IP, jenis browser, dan waktu akses, untuk menjaga
            keamanan dan mencari penyebab gangguan.
          </li>
        </ul>
        <p>
          Kami tidak meminta tanggal lahir, lokasi GPS, atau daftar kontak di HP-mu. Kamera, foto, dan mikrofon hanya dipakai
          saat kamu sendiri menambahkan kenangan atau bukti pembayaran.
        </p>
      </>
    ),
  },
  {
    id: "tujuan",
    title: "Untuk apa datanya dipakai",
    body: (
      <>
        <ul>
          <li>Membuat akunmu dan menjaganya tetap aman.</li>
          <li>Memilih misi yang sesuai usia dan keadaan keluargamu.</li>
          <li>Menampilkan jadwal salat, pengingat, dan kemajuanmu.</li>
          <li>Mengirim notifikasi pengingat jika kamu menyalakannya.</li>
          <li>Menghubungkan akun anak dengan walinya, dan anggota di Ruang Keluarga.</li>
          <li>Menjawab pertanyaanmu di Sahabat Bhakti AI.</li>
          <li>Memproses pesanan kelas dan sedekah.</li>
          <li>Mengirim email yang kamu minta, misalnya untuk mengatur ulang kata sandi.</li>
        </ul>
        <p>
          Dasarnya adalah persetujuan yang kamu berikan saat mendaftar, atau persetujuan wali untuk akun anak. Catatan server
          kami pakai karena dibutuhkan untuk mengamankan layanan.
        </p>
      </>
    ),
  },
  {
    id: "kesehatan",
    title: "Informasi kesehatan dan data orang lain",
    body: (
      <>
        <p>
          Nama obat dan jadwal kontrol termasuk informasi kesehatan, yang dilindungi lebih ketat oleh hukum. Bagian ini tidak
          wajib diisi, dan hanya terlihat oleh akun yang menulisnya.
        </p>
        <p>
          Sebelum mencatat obat, nomor telepon, atau cerita tentang orang tua dan keluarga, atau menyimpan foto dan suara mereka, mintalah izin mereka. Tulis
          seperlunya saja. Mereka juga boleh meminta kami menghapus data tentang dirinya.
        </p>
      </>
    ),
  },
  {
    id: "anak",
    title: "Data anak",
    body: (
      <>
        <p>
          Anak di bawah 18 tahun hanya diminta mengisi nama, email, kata sandi, peran, dan kelompok usia sebelum disetujui.
          Selebihnya baru bisa diisi setelah orang tua atau wali menyetujui dari akunnya sendiri.
        </p>
        <p>Wali yang terhubung bisa melihat:</p>
        <ul>
          <li>jumlah misi yang selesai hari ini,</li>
          <li>jumlah hari aktif selama tujuh hari terakhir,</li>
          <li>catatan kebaikan yang sengaja dibagikan anak.</li>
        </ul>
        <p>
          Judul misi, jurnal, surat, kapsul waktu, kenangan, bacaan Al-Qur&apos;an, isi Bhakti Care, percakapan dengan AI, dan
          catatan yang tidak dibagikan tidak terlihat oleh wali.
        </p>
        <ul>
          <li>Anak di bawah 13 tahun hanya bisa menyimpan foto dan suara jika wali mengizinkan, dan tidak memakai AI.</li>
          <li>Usia 13 sampai 17 tahun hanya bisa memakai AI jika wali mengizinkan.</li>
          <li>Anak hanya bisa masuk Ruang Keluarga jika wali menambahkannya. Semua anggota membaca isi ruang itu.</li>
          <li>Pengguna di bawah 18 tahun tidak bisa memesan kelas atau sedekah.</li>
        </ul>
        <p>
          Wali bisa mencabut persetujuan kapan saja di halaman Keluarga. Akun anak langsung terkunci, tetapi datanya belum
          terhapus. Untuk menghapusnya, pakai tombol Hapus akun di akun anak atau minta kepada kami lewat email.
        </p>
      </>
    ),
  },
  {
    id: "berbagi",
    title: "Siapa saja yang menerima data",
    body: (
      <>
        <p>Kami memakai penyedia layanan berikut untuk menjalankan BHAKTI:</p>
        <ul>
          <li>
            <strong>Supabase</strong> menyimpan akun dan database, di Singapura.
          </li>
          <li>
            <strong>Vercel</strong> menjalankan aplikasi, dengan server di Singapura dan jaringan pengantar di beberapa negara.
          </li>
          <li>
            <strong>{LEGAL_OPERATOR?.emailProvider ?? "Layanan pengirim email"}</strong> mengirim email dari BHAKTI. Yang
            diterimanya hanya alamat emailmu dan isi email itu.
          </li>
          <li>
            <strong>Anthropic</strong> menjalankan Claude, AI di balik Sahabat Bhakti AI. Yang dikirim adalah pertanyaanmu,
            beberapa pesan sebelumnya, kelompok usia, kondisi keluarga, pilihan konten, dan kode acak pengganti identitasmu.
            Nama dan emailmu tidak kami sertakan, jadi jangan menuliskan data pribadi di pertanyaan.
          </li>
          <li>
            <strong>Layanan notifikasi browsermu</strong> (Google, Apple, Mozilla, atau Microsoft) mengantar notifikasi jika
            kamu menyalakannya. Isinya terenkripsi sehingga tidak bisa mereka baca, tetapi mereka mengetahui perangkat tujuan
            dan waktu kirimnya. Judul pengingat hanya ikut dikirim jika kamu memilihnya.
          </li>
        </ul>
        <p>Artinya, datamu disimpan dan diproses di luar Indonesia.</p>
        <p>
          Di Ruang Keluarga, semua anggota melihat nama tampilan, avatar, dan isi ruang itu. Untuk kelas dan sedekah, data
          pesanan dan bukti pembayaran bisa dilihat pengelola dan penyelenggara program untuk mencocokkan pembayaran.
        </p>
        <p>
          Pengelola BHAKTI secara teknis bisa membuka database. Akses itu hanya dipakai untuk memperbaiki gangguan, menjaga
          keamanan, memeriksa pembayaran, dan memenuhi permintaanmu. Termasuk jurnal dan kapsul waktu, yang tidak dienkripsi
          khusus. Kami juga bisa menyerahkan data jika diwajibkan oleh hukum.
        </p>
        <p>
          Jika kamu mengetuk tombol WhatsApp atau tautan ke situs lain, kamu berpindah ke layanan itu dan kebijakan privasi
          merekalah yang berlaku.
        </p>
      </>
    ),
  },
  {
    id: "cookie",
    title: "Cookie",
    body: (
      <p>
        BHAKTI hanya memakai cookie yang dibutuhkan: untuk menjaga kamu tetap masuk, mengamankan proses ganti kata sandi, dan
        mengingat pilihan tema. Tidak ada cookie iklan atau pelacakan.
      </p>
    ),
  },
  {
    id: "lama",
    title: "Berapa lama disimpan",
    body: (
      <p>
        Data disimpan selama akunmu ada. Saat kamu menghapus akun, data akun dan semua catatannya langsung dihapus dari
        database, termasuk foto dan rekaman suaranya. Agenda dan target yang kamu buat di Ruang Keluarga tetap ada untuk anggota
        lain, tanpa namamu. Catatan server di penyedia layanan bisa bertahan sementara, lalu terhapus mengikuti jadwal mereka.
      </p>
    ),
  },
  {
    id: "keamanan",
    title: "Cara kami menjaganya",
    body: (
      <>
        <p>
          Koneksi ke BHAKTI terenkripsi, dan database membatasi setiap akun agar hanya bisa membuka data yang menjadi haknya.
          Meski begitu, tidak ada sistem yang aman sepenuhnya. Pakai kata sandi yang tidak kamu pakai di tempat lain.
        </p>
        <p>
          Jika terjadi kebocoran data pribadi, kami memberi tahu pengguna yang terdampak dan lembaga yang berwenang paling
          lambat 3 x 24 jam.
        </p>
      </>
    ),
  },
  {
    id: "hak",
    title: "Hakmu atas data",
    body: (
      <>
        <p>
          Sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, kamu bisa:
        </p>
        <ul>
          <li>bertanya data apa yang kami simpan dan meminta salinannya,</li>
          <li>memperbaiki data yang salah,</li>
          <li>menarik persetujuan, membatasi pemakaian data, atau menghapus datamu,</li>
          <li>mengajukan keberatan atau keluhan.</li>
        </ul>
        <p>
          Nama tampilan, pilihan, dan kota bisa diubah di Pengaturan. Di sana juga ada tombol Hapus akun. Untuk permintaan
          lain, kirim email dari alamat yang terdaftar di akunmu. Orang tua atau wali bisa melakukannya untuk anak. Kami
          menindaklanjuti paling lambat 3 x 24 jam setelah permintaan diterima.
        </p>
      </>
    ),
  },
  {
    id: "perubahan",
    title: "Jika kebijakan ini berubah",
    body: (
      <p>
        Versi terbaru selalu ada di halaman ini beserta tanggalnya. Perubahan penting kami beri tahukan lewat aplikasi atau
        email sebelum berlaku.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Kebijakan Privasi"
      intro="Halaman ini menjelaskan data yang disimpan BHAKTI, alasannya, dan pilihan yang kamu punya. Untuk pengguna anak, bacalah bersama orang tua atau wali."
      sections={SECTIONS}
      related={{ href: LEGAL_PATHS.terms, label: "Syarat & Ketentuan" }}
    />
  );
}
