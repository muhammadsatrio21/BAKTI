# Arsitektur BHAKTI

## Alur pengguna

Splash → Masuk/Daftar → Onboarding → Beranda.

`requireAccount()` (`src/features/profile/account.ts`) dipanggil di setiap halaman aplikasi. Fungsi ini mengalihkan ke `/login` jika belum masuk, dan ke `/onboarding` jika profil belum lengkap atau wali belum menyetujui.

## Akun di bawah 18 tahun

1. Anak mendaftar, lalu memilih kelompok usia. Belum ada data lain yang diminta.
2. Anak membuat kode 8 karakter yang berlaku 24 jam dan sekali pakai.
3. Wali masuk dengan akunnya sendiri, membuka **Keluarga**, memasukkan kode, memeriksa nama anak, lalu menyetujui.
4. Persetujuan dicatat di `consent_records`. Wali bisa mencabutnya kapan saja, dan akun anak langsung terkunci.

Aturan ini dijaga di database (`private.is_active`), jadi tidak bisa dilewati dari browser.

### Mengganti kelompok usia

| Siapa | Di mana | Aturan |
|---|---|---|
| Pengguna 18 tahun ke atas | Pengaturan > Kelompok usia | Bebas antara Dewasa dan Lansia. Pindah ke usia anak langsung mengunci akun sampai wali menyetujui, dan ditolak jika ia masih menjadi wali. |
| Anak dan remaja | Tidak bisa sendiri | Minta wali. Saat belum disetujui dan salah pilih, hapus akun lalu daftar ulang. |
| Wali | Keluarga > Ganti kelompok usia | Bisa mengubah usia anaknya. Memilih 18 tahun ke atas melepas hubungan wali, dan tercatat sebagai `released` di `consent_records`. |

XP, riwayat, dan catatan tidak berubah. Hanya misi hari ini yang belum selesai dipilih ulang. Aturannya ada di `set_my_age_group()` dan `set_child_age_group()`.

Batasnya: usia dan status wali berdasarkan pengakuan pengguna.

## Database

| Tabel | Isi | Siapa yang bisa membaca |
|---|---|---|
| `profiles`, `user_preferences` | Peran, usia, nama tampilan, konten, kota, tujuan, ukuran teks, animasi, pintasan Beranda | Pemilik |
| `guardian_invites` | Kode wali | Tidak ada, hanya lewat fungsi |
| `guardian_links`, `consent_records` | Hubungan dan riwayat persetujuan | Anak dan walinya |
| `mission_templates`, `xp_rules` | Katalog misi dan besar XP | Semua yang sudah masuk |
| `mission_assignments`, `xp_ledger` | Misi harian dan buku besar XP | Pemilik |
| `initiative_logs` | Bhakti Tanpa Disuruh | Pemilik, dan wali jika dibagikan |
| `care_reminders`, `care_logs` | Pengingat dan tanda selesainya | Pemilik |
| `push_subscriptions` | Perangkat yang menyalakan notifikasi | Pemilik, hanya perangkat yang sedang dipakai |
| `care_snoozes` | Jam baru pengingat yang ditunda, hanya untuk satu hari | Pemilik |
| `care_contacts`, `care_notes` | Nomor keluarga dan catatan perhatian | Pemilik |
| `challenge_runs`, `challenge_days` | 30 Hari Berbakti | Pemilik |
| `lesson_progress` | Kemajuan Bhakti Academy | Pemilik |
| `quran_reading_progress`, `quran_bookmarks`, `quran_settings` | Posisi bacaan, penanda, dan tampilan Al-Qur'an | Pemilik, wali pun tidak |
| `tasbih_counters` | Hitungan tasbih terakhir | Pemilik, wali pun tidak |
| `story_progress` | Penanda dan riwayat baca Kisah teladan | Pemilik, wali pun tidak |
| `families`, `family_activities`, `family_goals`, `family_appreciations` | Isi Ruang Keluarga | Semua anggota ruang |
| `family_members`, `family_invites` | Anggota dan kode undangan | Tidak ada, hanya lewat fungsi |
| `parent_letters` | Surat untuk Ayah & Ibu | Pemilik, wali pun tidak |
| `time_capsules` | Kapsul Waktu. Isinya baru terbaca lewat fungsi setelah tanggal buka | Pemilik, wali pun tidak |
| `ramadan_goals`, `ramadan_activity_logs` | Target dan catatan Ramadan | Pemilik, wali pun tidak |
| `memory_entries`, `memory_attachments` | Ruang Kenangan. Foto dan suaranya di bucket privat `kenangan` | Pemilik, wali pun tidak |
| `ai_settings`, `ai_conversations`, `ai_messages` | Pilihan dan riwayat Sahabat Bhakti AI | Pemilik, wali pun tidak |
| `ai_requests` | Penghitung batas pemakaian AI | Tidak ada, hanya lewat fungsi |
| `organizers`, `programs`, `program_options`, `program_posters`, `class_sessions` | Katalog kelas dan sedekah | Semua pengguna masuk |
| `class_access` | Tautan Zoom | Tidak ada, hanya lewat fungsi untuk peserta yang pembayarannya berhasil |
| `payment_accounts` | Rekening dan QRIS | Hanya pemilik pesanan sungguhan yang belum dibayar |
| `orders`, `order_events`, `payment_proofs` | Pesanan, riwayat, dan bukti di bucket privat `bukti-pembayaran` | Pemilik, wali pun tidak |
| `distribution_reports` | Laporan penyaluran sedekah | Semua pengguna masuk |
| `habits`, `habit_logs` | Kebiasaan dan tanda selesainya | Pemilik, wali pun tidak |
| `journals`, `journal_drafts` | Jurnal dan tulisan yang belum disimpan | Pemilik, wali pun tidak |

XP hanya bisa ditulis oleh fungsi database. Kunci unik `(user_id, source)` membuat XP untuk kegiatan yang sama tidak mungkin tercatat dua kali.

**Mengubah misi atau XP:** ubah tabel `mission_templates` atau `xp_rules` di Table Editor Supabase. Kode aplikasi tidak perlu disentuh.

## Pengalaman per usia

Aplikasinya satu untuk semua usia. `src/features/personalization/config.ts` mengatur yang berbeda untuk Anak, Remaja, Dewasa, dan Lansia: susunan Beranda, pintasan, sapaan, pelajaran yang disarankan, dan ukuran teks bawaan. Menambah atau memindah bagian Beranda cukup di berkas itu.

- `age_group` hanya soal usia. Peran (`mode`) terpisah, opsional, dan tidak memberi hak akses.
- Misi dipilih di database oleh `private.pick_template()`. Misi yang `age_groups`-nya hanya satu dan misi yang sesuai tujuan pengguna (`goals`) lebih sering muncul.
- Lansia mendapat dua misi per hari. Lansia yang tidak menjawab keadaan keluarganya hanya menerima misi yang juga pas jika orang tuanya sudah wafat.
- Ukuran teks dan animasi disimpan di `user_preferences`, dibawa oleh `ExperienceRoot`, lalu dibaca `globals.css` lewat `html:has(...)`. Karena itu ukuran huruf ditulis dalam `rem`, bukan `px`.

## Jadwal salat

Dihitung di server dengan library [adhan](https://github.com/batoulapps/adhan-js) dari titik pusat kota pilihan pengguna, ditambah 2 menit pengaman. `tests/prayer.test.ts` membandingkannya dengan jadwal Kemenag untuk Jakarta Selatan, Desember 2026, dengan selisih paling banyak 1 menit. Kota lain belum dibandingkan dengan jadwal resmi. Kota baru ditambahkan di `src/features/prayer/cities.ts`.

## Ruang Keluarga

- `/family/room` memuat agenda, target bersama, dan apresiasi. Satu akun berada di paling banyak satu ruang.
- Orang dewasa bergabung dengan kode sekali pakai yang berlaku 24 jam, setelah melihat nama ruang dan pengundangnya. Akun tidak pernah terhubung lewat nama atau email.
- Akun di bawah 18 tahun hanya bisa dimasukkan oleh walinya. Jika walinya keluar atau izinnya dicabut, anak ikut keluar. Aturan ini dijalankan oleh `private.tidy_family()` di akhir transaksi.
- Semua isi ruang terbaca oleh seluruh anggota, supaya tidak ada pesan tersembunyi kepada anak. Jurnal, ibadah, kebiasaan, dan misi tidak ikut terlihat.
- Target tidak mencatat siapa yang menambah hitungan, supaya tidak menjadi perbandingan. Tidak ada XP.
- Pilihan di `src/features/family-room/config.ts` harus sama dengan aturan `check` di database. `tests/family-room.test.ts` memeriksanya.
- Agenda keluarga belum mengirim notifikasi ke HP.

## Surat, Kapsul Waktu, dan Ruang Kenangan

- Surat tidak pernah dikirim otomatis. Pengguna menyalin, mencetak, atau membagikannya sendiri.
- Kapsul Waktu dikunci dengan tanggal di server, bukan jam perangkat. Ini kunci tanggal, **bukan enkripsi**: pengelola database tetap bisa membacanya.
- Foto diperkecil dan data lokasinya dibuang di browser sebelum diunggah. Batasnya 10 MB per berkas dan 50 MB per akun.
- Berkas hanya dibuka lewat tautan sementara. Menghapus akun menghapus berkasnya lebih dulu lewat Storage API, karena SQL tidak menghapus isi Storage.
- Anak di bawah 13 tahun baru bisa menyimpan foto dan suara jika walinya mengizinkan (`guardian_links.allow_media`).

## Kelas dan Sedekah

- Kelas (`/family/classes`) dan Sedekah (`/family/charity`) memakai satu alur pesanan dan pembayaran di `src/features/orders/`.
- Browser hanya mengirim pilihan, jumlah, niat, dan metode. Harga dan total dihitung database.
- Pembayaran masih **simulasi** sampai pengelola mengonfirmasi rekening dan membuka programnya. Panduannya ada di [pembayaran.md](pembayaran.md).
- Status "berhasil" hanya bisa diberikan lewat SQL Editor. Aplikasi tidak punya hak untuk melakukannya.
- Akun di bawah 18 tahun bisa melihat, tetapi tidak bisa memesan. Sedekah tidak menghasilkan XP.
- Bukti diperkecil dan data lokasinya dibuang di browser sebelum diunggah, lalu dihapus bersama akunnya.

## Mode Ramadan

- `estimateRamadan()` menghitung perkiraan awal Ramadan dari kalender Umm al-Qura. Halamannya menyebutnya perkiraan, dan pengguna memilih tanggal sesuai keputusan pemerintah atau ormasnya.
- Waktu sahur dan berbuka memakai jadwal salat dari kota yang dipilih. Jenis pengingat `sahur` dan `iftar` harus dikenal Edge Function `send-reminders`.

## Sahabat Bhakti AI

1. `ChatRoom.tsx` mengirim pertanyaan ke `/api/companion`. Kunci `ANTHROPIC_API_KEY` hanya dibaca di server oleh `service.ts`.
2. Server memeriksa mode akun (`getCompanionMode`) dan tanda bahaya (`safety.ts`), lalu mencatat pemakaian lewat `claim_ai_request()`.
3. Jawaban Claude dialirkan sambil diperiksa. Jawaban yang memuat kutipan ayat atau hadis dihentikan, karena AI bisa keliru mengutip.

| Akun | Yang didapat |
|---|---|
| Di bawah 13 tahun | Pertanyaan pilihan dengan jawaban tulisan BHAKTI, tanpa AI |
| 13 sampai 17 tahun | Sama, sampai wali mengizinkan AI (`guardian_links.allow_ai`) |
| 18 tahun ke atas | AI, setelah menyetujui penjelasan data |
| Kunci belum dipasang | Pertanyaan pilihan, dan halaman menyebut AI belum dihubungkan |

- Batasnya 5 pertanyaan per menit dan 30 per hari untuk tiap akun, serta 2.000 per hari untuk seluruh aplikasi. Angkanya ada di `claim_ai_request()`.
- Nama dan email tidak dikirim ke Anthropic. Riwayat baru disimpan jika pengguna menyalakannya.
- Pesan tentang menyakiti diri tidak dikirim ke AI dan tidak disimpan. Pengguna langsung melihat kartu bantuan.
- Pendeteksi bahaya dan kutipan memakai daftar kata, jadi tidak sempurna. Tambahkan contoh baru di `tests/companion.test.ts` sebelum mengubah polanya.

## Bhakti Care dan pengingat

- `src/features/care/agenda.ts` menentukan pengingat mana yang jatuh pada suatu tanggal. Database hanya menyimpan aturannya, bukan satu baris per hari.
- Lonceng menampilkan agenda hari ini, dan `/api/reminders/[id]/calendar` membuat berkas `.ics` sebagai alarm cadangan di kalender HP.
- Jenis pengingat mengikuti kondisi keluarga dan pilihan konten (`getAvailableKinds` di `src/features/care/config.ts`).
- Tunda hanya berlaku untuk hari itu dan tidak boleh melewati tengah malam. Jam barunya dihitung `snooze_reminder()` dan disimpan di `care_snoozes`, sedangkan jadwal aslinya tetap. `private.due_pushes()` mengirim notifikasi pada jam baru itu, jadi setiap versi baru fungsi ini wajib tetap membaca `care_snoozes`.
- Isi halaman Bhakti Care untuk pengguna yang berjauhan dan yang orang tuanya sudah wafat diatur di `src/features/care/space.ts`. Pilihannya sukarela, dari `family_context` di Pengaturan.
- Tulis Pesan (`src/features/messages`) menyusun pesan di perangkat pengguna. Tidak ada yang disimpan atau dikirim oleh BHAKTI: pengguna sendiri yang menekan kirim di WhatsApp atau aplikasi lain.

## Notifikasi ke HP

1. Pengguna menyalakan notifikasi di **Pengaturan > Notifikasi**. Alamat perangkatnya disimpan di `push_subscriptions` dan terikat pada sesi login, jadi keluar dari akun otomatis menghentikan notifikasi di perangkat itu.
2. Setiap menit, `pg_cron` di Supabase menjalankan `private.push_tick()`. Jika ada pengingat yang jatuh tempo, fungsi ini memanggil Edge Function `send-reminders`.
3. Edge Function mengirim notifikasi terenkripsi lewat layanan push milik browser. Kiriman yang gagal dicoba lagi selama 15 menit.
4. `public/sw.js` menampilkan notifikasi di HP dan membuka agenda saat diketuk.

- Penjadwalnya di Supabase karena paket Hobby Vercel paling cepat setiap 15 menit.
- Judul pengingat bawaannya tidak dikirim, sebab layar kunci bisa dibaca orang lain. Catatan pengingat tidak pernah dikirim.
- Aturan tanggal ada di dua tempat dan harus sama: `occursOn()` di `agenda.ts` dan `private.due_pushes()` di database. Hal yang sama berlaku untuk `getAvailableKinds()`.
- Bukti pembayaran sungguhan memakai jalur yang sama lewat `private.due_payment_pushes()`, tetapi dikirim ke akun di `private.payment_reviewers` dan dicoba selama 24 jam. Ketukannya membuka `/api/payments/review`, yang mengarahkan ke SQL Editor Supabase.
- iPhone dan iPad harus memasang BHAKTI di layar utama (iOS 16.4 atau lebih baru).
- Izin notifikasi berlaku per alamat situs. Jika alamat utama berganti, pengguna perlu menyalakannya lagi di alamat baru.

## 30 Hari Berbakti dan badge

Tantangan maju setelah satu hari diselesaikan, paling banyak satu per tanggal. Hari yang terlewat tidak mengulang dari awal. Misinya diambil dari `mission_templates`. Badge dihitung dari fungsi `get_progress()` dengan aturan di `src/features/missions/badges.ts`.

## Kebiasaan, Jurnal, dan Statistik

- Kebiasaan (`/missions/habits`) tidak memberi XP, karena ibadah bukan sesuatu yang dinilai dengan angka. Catatan bisa dilengkapi sampai 7 hari ke belakang. Batas ini dijaga di `MAX_DAYS_BACK` dan di aturan RLS.
- Pengingat kebiasaan memakai jalur notifikasi HP yang sama dengan Bhakti Care. Nama kebiasaan tidak dikirim, kecuali pengguna memilih menampilkan judul.
- Jurnal (`/journal`) hanya terbaca oleh pemiliknya. Draf disimpan di database, bukan di browser, supaya tidak tertinggal di HP yang dipakai bersama. Draf hanya untuk jurnal baru, bukan saat mengubah jurnal lama.
- Isi jurnal tidak dienkripsi khusus, jadi pengelola database secara teknis bisa membukanya. Jangan menampilkan isinya di alat admin mana pun.
- Statistik (`/profile/statistics`) memakai `get_activity()`, yang menghitung kegiatan per hari dari data pengguna sendiri. Tingkat rinciannya per usia diatur oleh `hasFullStatistics` di `personalization/config.ts`.

## Ayat dan doa

Semua ayat ada di `src/features/doa/verses.ts`, beserta sumbernya. Selama `VERSES_REVIEWED` bernilai `false`, pengguna hanya melihat nama surah dan nomor ayat. Ubah menjadi `true` setelah teksnya diperiksa orang yang berwenang. Ketentuan QuranEnc: teks tidak boleh diubah, sumber dan nomor versi harus tampil, dan versi terbaru harus dipakai.

## Al-Qur'an, zikir, dan tasbih

- Teksnya tersimpan di aplikasi: `src/features/quran/data/` (satu berkas per surah) dan `src/features/dhikr/hadiths.json`. Sumber dan ketentuannya ada di [SOURCES.md](../src/features/quran/SOURCES.md).
- `src/features/quran/review.ts` adalah pintu pemeriksaan. Nilainya `true` sejak pemilik aplikasi menyatakan sudah memeriksa teksnya (24 Desember 2026). Jika `false`, halaman dan tautannya tidak muncul. Untuk melihat hasilnya di komputer sendiri, jalankan `SHOW_UNREVIEWED_TEXT=1 npm run dev`. Jangan memasang pengaturan ini di Vercel.
- Posisi bacaan mengikuti ayat yang melewati bagian atas layar, lalu disimpan sesaat setelah pengguna berhenti menggulir (`useReadingPosition.ts`). Membuka surah saja tidak menimpa posisi lama.
- Pencarian berjalan di server terhadap teks yang sama, tanpa layanan luar.
- Tasbih menyimpan satu hitungan per akun, tanpa riwayat harian dan tanpa XP, karena jumlah hitungan bukan ukuran ibadah.
- Audio murottal belum ada karena belum ditemukan rekaman dengan izin yang jelas.

## Kisah teladan

- Kisah (`/stories`) ditulis di `src/features/stories/stories.ts`. Setiap bagian menunjuk ayat atau hadisnya, dan teks aslinya bisa dibuka tepat di bawahnya. Ceritakan hanya yang ada di sumber itu.
- `ages` membatasi kisah untuk usia tertentu. Batas ini diperiksa di server, dan kisah untuk usia lain diperlakukan seperti tidak ada.
- Teksnya sudah diperiksa pemilik aplikasi. Teks baru atau yang diubah harus diperiksa lagi (`stories` di `src/features/quran/review.ts`). Selama bernilai `false`, halaman dan tautannya tidak muncul.
- Ilustrasinya (`StoryScene.tsx`) hanya tempat dan benda. Jangan menggambar tokohnya.
- Kisah ulama belum ada karena belum ditemukan sumber yang jelas dan boleh dipakai.

## Bhakti Academy

Pelajaran ditulis di `src/features/academy/lessons.ts`. Kunci pelajaran disimpan di database, jadi jangan diganti setelah dipakai.

## Dokumen hukum

Kebijakan Privasi dan Syarat & Ketentuan ada di `src/app/(legal)/`. Pengelola dan versinya diatur di `src/lib/auth/legal.ts`. **Setiap fitur yang menyimpan data baru atau memakai layanan luar baru harus ikut memperbarui Kebijakan Privasi**, dan `CONSENT_POINTS` di `src/features/family/consent.ts` jika menyangkut data anak.

Versi yang disetujui saat mendaftar tersimpan di `auth.users.raw_user_meta_data.legal_version`.

## Tata letak dan ukuran layar

| Lebar layar | Navigasi | Isi halaman |
|---|---|---|
| Di bawah 768px (HP) | Bilah bawah | Satu kolom |
| 768 sampai 1023px (tablet) | Sidebar ringkas, ikon dan nama | Satu kolom yang lebih lega |
| 1024px ke atas (desktop) | Sidebar lengkap | Dua kolom, lebar isi paling banyak 1280px |

- Jarak tepi halaman diatur satu kali lewat `--gutter` di `src/styles/tokens.css`.
- Kelas `page-split` (dua kolom) dan `card-link` (kartu yang bisa ditekan) ada di `src/app/globals.css`, bersama semua animasi. Animasi otomatis dimatikan untuk pengguna yang mengurangi gerakan di perangkatnya.
- Halaman bacaan dan formulir memakai `max-w-reading`, dengan `isNarrow` di `PageHeader` agar judulnya sejajar.
- Beranda memakai Bento Grid. Susunan barisnya (`pair`, `full`, `split`, `cards`) diatur per usia di `personalization/config.ts`, dan lebarnya oleh kelas `bento-pair` serta `bento-cards` di `globals.css`.
- `TileGrid` menyusun deretan pintasan. Menu utama dan halaman yang ikut menyalakannya diatur di `ITEMS` pada `MainNavigation.tsx`.

## Desain premium V3.1

- Semua warna ada di `src/styles/tokens.css`, untuk mode terang dan gelap sekaligus. Jangan menulis kode warna di komponen.
- Gaya tombol ada di `components/ui/buttonStyles.ts`: `primary`, `secondary`, `gold` (ajakan di kartu berilustrasi), dan `danger`.
- `EmptyState` dipakai saat belum ada isi. Beri `action` hanya jika formulirnya belum terlihat di halaman itu.
- `useToast` mengabarkan bahwa sesuatu tersimpan. Kesalahan tetap memakai `FormAlert` di dekat tombolnya. Untuk halaman yang dibuka setelah menyimpan, pakai `SavedToast` dan alamat `?tersimpan=ya`.
- `LevelUp` muncul saat level bertambah selama halaman terbuka, bukan setiap kali halaman dibuka.
- Pintasan Beranda pilihan pengguna disimpan di `user_preferences.shortcuts`. Kunci baru harus ditambahkan di `TileId`, `tiles.ts`, dan aturan `check` di database. `tests/personalization.test.ts` memeriksa ketiganya.

## Saat sinyal terputus

- Setiap tombol dan formulir memanggil aksi server lewat `tryAction` atau `useAuthForm` (`src/lib/tryAction.ts`).
  Jika sinyal putus, muncul pesan di dekat tombol. Tanpa itu seluruh halaman diganti layar kesalahan.
- Jurnal, surat, dan kapsul waktu menyimpan sendiri, termasuk saat halaman ditinggalkan atau aplikasi disembunyikan.
- Notifikasi HP terikat pada sesi masuk. Untuk memeriksa ulang kata sandi pakai `checkPassword`
  (`src/lib/auth/supabase.ts`), jangan `signInWithPassword`, supaya sesinya tidak berganti.

## Tahap pengembangan

| Tahap | Status |
|---|---|
| 1. Fondasi | Selesai |
| 2. Autentikasi dan onboarding | Selesai. SMTP dan identitas pengelola diisi pemilik aplikasi, lihat [email.md](email.md) |
| 3. Aplikasi inti | Selesai |
| 4. Al-Qur'an, doa, zikir, kisah teladan, pengingat salat | Selesai, kecuali audio murottal dan pemberitahuan waktu salat |
| 5. Kiblat, Hijriah, target tilawah, Ramadan | Mode Ramadan sudah ada, sisanya belum |
| 6. Badge, Pohon Bhakti, Academy, Ruang Keluarga | XP, badge, Academy, dan Ruang Keluarga sudah ada, sisanya menyusul |
| 6b. Surat, Kapsul Waktu, Ruang Kenangan, Sahabat Bhakti AI | Selesai |
| 6c. Desain premium V3.1 (Bento Grid, Dark Mode, badge, tampilan kosong) | Selesai |
| 6d. Kelas dan Sedekah dengan pembayaran manual | Transfer bank untuk Sedekah sudah dibuka, Kelas dan QRIS masih simulasi |
| 7. Pengujian menyeluruh | Dilakukan di setiap tahap |

## Urutan memasang versi baru

1. Edge Function `send-reminders`, jika `supabase/functions/` berubah. Versi baru tetap mengenali jenis pengingat lama.
2. Migrasi baru di `supabase/migrations/`, sesuai urutan nama.
3. Kode aplikasi, dengan menggabungkan ke `main`.
