# BHAKTI

Aplikasi yang membantu keluarga membangun kebiasaan berbakti kepada orang tua. *Dari kebiasaan menjadi karakter.*

Sudah ada: splash screen, autentikasi, onboarding dengan persetujuan wali, Beranda, Misi harian, Bhakti Tanpa Disuruh, Kebiasaan, Jurnal, Statistik, jadwal salat, Al-Qur'an, zikir, tasbih, Kisah teladan, Keluarga, Kelas, Sedekah, Profil, dan Pengaturan. Rencana dan arsitekturnya ada di [docs/architecture.md](docs/architecture.md). Cara membuka pembayaran Kelas dan Sedekah ada di [docs/pembayaran.md](docs/pembayaran.md).

## 1. Menjalankan di komputer

1. Pasang [Node.js](https://nodejs.org) versi LTS terbaru (minimal 22.18).
2. Buka folder ini di VS Code, lalu buka **Terminal > New Terminal**.
3. Pasang kebutuhan aplikasi (cukup sekali, perlu internet):

   ```bash
   npm install
   ```

4. Jalankan:

   ```bash
   npm run dev
   ```

5. Buka <http://localhost:3000>. Tekan `Ctrl + C` di terminal untuk berhenti.

Tanpa pengaturan lain, aplikasi berjalan dalam **mode demo**: tampilan dan validasi berfungsi, tetapi tidak ada akun yang dibuat.

## 2. Menghubungkan Supabase

1. Buat project di [supabase.com](https://supabase.com).
2. Salin `.env.example` menjadi `.env.local`.
3. Isi `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` dari tombol **Connect** di dashboard Supabase. Jangan memakai *secret key*.
4. Di bagian **Authentication** dashboard Supabase:
   - **URL Configuration**: isi Site URL `http://localhost:3000`, lalu tambahkan `http://localhost:3000/**` ke Redirect URLs.
   - **Email provider**: matikan *Confirm email* agar pengguna baru langsung masuk tanpa verifikasi, dan atur panjang minimal kata sandi menjadi 8 dengan huruf dan angka.
   - **Email Templates** (disarankan, agar tautan bisa dibuka di perangkat mana pun). Ganti alamat tautannya:

     | Template | Alamat tautan |
     |---|---|
     | Confirm signup | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` |
     | Reset password | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` |

     Template bawaan juga berfungsi, asalkan tautan dibuka di browser yang sama.

   > Selama belum memasang SMTP sendiri, Supabase **hanya mengirim email ke alamat anggota tim** di akun Supabase-mu, dan jumlahnya per jam sangat terbatas. Untuk uji coba, daftarlah di BHAKTI memakai email akun Supabase-mu. Cara membukanya untuk semua pengguna ada di [docs/email.md](docs/email.md).

5. Siapkan database: buka **SQL Editor**, lalu jalankan isi semua berkas di `supabase/migrations/` satu per satu, sesuai urutan nama.
6. Siapkan notifikasi HP (boleh dilewati saat mengembangkan):
   - Pasang Edge Function: `npx supabase functions deploy send-reminders --no-verify-jwt --project-ref KODE-PROJECT`. Function ini memeriksa kunci rahasianya sendiri.
   - Di **SQL Editor**, isi alamatnya, lalu panggil sekali untuk membuat kunci push:

     ```sql
     update private.push_config set function_url = 'https://KODE-PROJECT.supabase.co/functions/v1/send-reminders';
     select net.http_post(url := function_url, headers := jsonb_build_object('x-push-secret', secret), timeout_milliseconds := 30000)
       from private.push_config;
     ```

   Setelah itu, **Pengaturan > Notifikasi** bisa dinyalakan. Jangan mengganti kuncinya, karena semua perangkat harus mendaftar ulang.
7. Untuk Sahabat Bhakti AI (boleh dilewati), isi `ANTHROPIC_API_KEY` di `.env.local`. Tanpa kunci ini, halamannya tetap berisi pertanyaan pilihan dan menyebut AI belum dihubungkan.
8. Hentikan lalu jalankan ulang `npm run dev`. Tulisan "Mode demo" akan hilang.

## 3. Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Menjalankan saat mengembangkan |
| `npm run build` lalu `npm start` | Membuat dan menjalankan versi produksi |
| `npm test` | Menguji validasi, Beranda per usia, level, badge, agenda, kebiasaan, jurnal, statistik, jadwal salat, pesanan, dan keutuhan teks Al-Qur'an |
| `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/security.sql` | Menguji hak akses database, lalu membatalkan semua data uji |
| `npm run lint` dan `npm run typecheck` | Mencari kesalahan kode |

## 4. Peta folder

| Lokasi | Isi |
|---|---|
| `src/styles/tokens.css` | Semua warna mode terang dan gelap. Ubah warna di sini. |
| `src/app/page.tsx` | Splash screen |
| `src/app/(auth)/` | Halaman login, register, forgot-password, reset-password |
| `src/app/(legal)/` | Kebijakan Privasi dan Syarat & Ketentuan |
| `src/app/auth/confirm/` | Penerima tautan dari email |
| `src/app/api/auth/session/` | Memberi tahu splash screen halaman tujuannya |
| `src/app/onboarding/` | Pengaturan awal dan layar tunggu persetujuan wali |
| `src/app/(main)/` | Halaman aplikasi: dashboard, missions, worship, family, profile, settings |
| `src/features/` | Logika dan tampilan per fitur |
| `src/components/navigation/` | Navigasi HP, tablet, dan desktop |
| `supabase/migrations/` | Struktur database, aturan akses, dan katalog misi |
| `supabase/functions/send-reminders/` | Pengirim notifikasi ke HP |
| `public/sw.js` | Penerima notifikasi di HP |
| `src/components/brand/` | Logo, splash screen, ornamen |
| `src/components/auth/` | Kerangka halaman dan formulir |
| `src/components/ui/` | Tombol, input, checkbox, pesan |
| `src/components/theme/` | Pengaturan tema |
| `src/lib/auth/actions.ts` | Proses login, daftar, dan reset di server |
| `src/lib/auth/session.ts` | Pemeriksa sesi. Untuk halaman aplikasi baru, pakai `requireAccount()` dari `src/features/profile/account.ts`. |
| `src/lib/validations/auth.ts` | Aturan email, nama, dan kata sandi |
| `src/proxy.ts` | Memperbarui sesi sebelum halaman dibuka |

## 5. Wajib sebelum dipakai pengguna sungguhan

- Isi nama dan email pengelola di `src/lib/auth/legal.ts` agar Syarat & Ketentuan serta Kebijakan Privasi berlaku. Mintalah orang yang paham hukum memeriksanya.
- Tinjau alur persetujuan wali. Usia dan status wali saat ini berdasarkan pengakuan pengguna, belum diverifikasi.
- Perbarui Kebijakan Privasi agar menyebut surat, kapsul waktu, catatan Ramadan, foto dan suara, pesanan kelas dan sedekah, nama yang diniatkan, bukti pembayaran, serta pertanyaan yang dikirim ke Anthropic.
- Kelas dan Sedekah masih simulasi. Ikuti [docs/pembayaran.md](docs/pembayaran.md) sebelum menerima uang sungguhan.
- Pasang batas biaya bulanan di Claude Console.
- Atur pembatasan percobaan per pengguna. Semua permintaan ke Supabase datang dari server BHAKTI, sehingga batas bawaan Supabase dihitung bersama untuk semua pengguna. Lihat [IP address forwarding](https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding).
- Pasang layanan email (SMTP) di Supabase. Ikuti [docs/email.md](docs/email.md).
- Isi `SITE_URL` dengan alamat `https://` agar cookie sesi hanya dikirim lewat koneksi aman.

## Catatan teknis

Opsi `cacheComponents` bawaan template Next.js dimatikan. Semua halaman di sini bergantung pada sesi dan tema tiap pengguna, jadi cache halaman belum bermanfaat dan hanya menambah kerumitan.
