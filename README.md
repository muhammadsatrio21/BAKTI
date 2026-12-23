# BAKTI

Aplikasi pembentukan karakter yang membantu keluarga membangun kebiasaan berbakti kepada orang tua.

Tahap ini berisi **Splash Screen dan modul Autentikasi**: masuk, daftar, lupa kata sandi, dan reset kata sandi.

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
   - **Email provider**: aktifkan *Confirm email*, dan atur panjang minimal kata sandi menjadi 8 dengan huruf dan angka.
   - **Email Templates** (disarankan, agar tautan bisa dibuka di perangkat mana pun). Ganti alamat tautannya:

     | Template | Alamat tautan |
     |---|---|
     | Confirm signup | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email` |
     | Reset password | `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` |

     Template bawaan juga berfungsi, asalkan tautan dibuka di browser yang sama.

   > Selama belum memasang SMTP sendiri, Supabase **hanya mengirim email ke alamat anggota tim** di akun Supabase-mu, dan jumlahnya per jam sangat terbatas. Untuk uji coba, daftarlah di BAKTI memakai email akun Supabase-mu. Lihat [Custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

5. Hentikan lalu jalankan ulang `npm run dev`. Tulisan "Mode demo" akan hilang.

## 3. Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Menjalankan saat mengembangkan |
| `npm run build` lalu `npm start` | Membuat dan menjalankan versi produksi |
| `npm test` | Menguji aturan validasi |
| `npm run lint` dan `npm run typecheck` | Mencari kesalahan kode |

## 4. Peta folder

| Lokasi | Isi |
|---|---|
| `src/styles/tokens.css` | Semua warna mode terang dan gelap. Ubah warna di sini. |
| `src/app/page.tsx` | Splash screen |
| `src/app/(auth)/` | Halaman login, register, forgot-password, reset-password |
| `src/app/auth/confirm/` | Penerima tautan dari email |
| `src/app/api/auth/session/` | Memberi tahu splash screen halaman tujuannya |
| `src/app/onboarding/`, `src/app/dashboard/` | Halaman sementara, sudah dilindungi login |
| `src/components/brand/` | Logo, splash screen, ornamen |
| `src/components/auth/` | Kerangka halaman dan formulir |
| `src/components/ui/` | Tombol, input, checkbox, pesan |
| `src/components/theme/` | Pengaturan tema |
| `src/lib/auth/actions.ts` | Proses login, daftar, dan reset di server |
| `src/lib/auth/session.ts` | Pemeriksa sesi. Pakai `requireUser()` di halaman privat baru. |
| `src/lib/validations/auth.ts` | Aturan email, nama, dan kata sandi |
| `src/proxy.ts` | Memperbarui sesi sebelum halaman dibuka |

## 5. Wajib sebelum dipakai pengguna sungguhan

- Terbitkan Syarat & Ketentuan serta Kebijakan Privasi, lalu isi alamatnya di `src/lib/auth/legal.ts`.
- Bangun onboarding dengan persetujuan orang tua/wali sebelum mengumpulkan data anak.
- Atur pembatasan percobaan per pengguna. Semua permintaan ke Supabase datang dari server BAKTI, sehingga batas bawaan Supabase dihitung bersama untuk semua pengguna. Lihat [IP address forwarding](https://supabase.com/docs/guides/auth/rate-limits/ip-forwarding).
- Pasang layanan email (SMTP) sendiri di Supabase.
- Isi `SITE_URL` dengan alamat `https://` agar cookie sesi hanya dikirim lewat koneksi aman.

## Catatan teknis

Opsi `cacheComponents` bawaan template Next.js dimatikan. Semua halaman di sini bergantung pada sesi dan tema tiap pengguna, jadi cache halaman belum bermanfaat dan hanya menambah kerumitan.
