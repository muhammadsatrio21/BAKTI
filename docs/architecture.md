# Arsitektur BHAKTI

## Alur pengguna

Splash → Masuk/Daftar → Onboarding → Beranda.

`requireAccount()` (`src/features/profile/account.ts`) dipanggil di setiap halaman aplikasi. Fungsi ini mengalihkan ke `/login` jika belum masuk, dan ke `/onboarding` jika profil belum lengkap atau wali belum menyetujui.

## Akun di bawah 18 tahun

1. Anak mendaftar, lalu memilih mode dan kelompok usia. Belum ada data lain yang diminta.
2. Anak membuat kode 8 karakter yang berlaku 24 jam dan sekali pakai.
3. Wali masuk dengan akunnya sendiri, membuka **Keluarga**, memasukkan kode, memeriksa nama anak, lalu menyetujui.
4. Persetujuan dicatat di `consent_records`. Wali bisa mencabutnya kapan saja, dan akun anak langsung terkunci.

Aturan ini dijaga di database (`private.is_active`), jadi tidak bisa dilewati dari browser. Kelompok usia tidak bisa diubah setelah disimpan. Jika salah pilih, akun perlu dihapus dan didaftarkan ulang.

Batasnya: usia dan status wali berdasarkan pengakuan pengguna.

## Database

| Tabel | Isi | Siapa yang bisa membaca |
|---|---|---|
| `profiles`, `user_preferences` | Mode, usia, nama tampilan, konten, kota | Pemilik |
| `guardian_invites` | Kode wali | Tidak ada, hanya lewat fungsi |
| `guardian_links`, `consent_records` | Hubungan dan riwayat persetujuan | Anak dan walinya |
| `mission_templates`, `xp_rules` | Katalog misi dan besar XP | Semua yang sudah masuk |
| `mission_assignments`, `xp_ledger` | Misi harian dan buku besar XP | Pemilik |
| `initiative_logs` | Bhakti Tanpa Disuruh | Pemilik, dan wali jika dibagikan |

XP hanya bisa ditulis oleh fungsi database. Kunci unik `(user_id, source)` membuat XP untuk kegiatan yang sama tidak mungkin tercatat dua kali.

**Mengubah misi atau XP:** ubah tabel `mission_templates` atau `xp_rules` di Table Editor Supabase. Kode aplikasi tidak perlu disentuh.

## Jadwal salat

Dihitung di server dengan library [adhan](https://github.com/batoulapps/adhan-js) dari titik pusat kota pilihan pengguna, ditambah 2 menit pengaman. `tests/prayer.test.ts` membandingkannya dengan jadwal Kemenag untuk Jakarta Selatan, Desember 2026, dengan selisih paling banyak 1 menit. Kota lain belum dibandingkan dengan jadwal resmi. Kota baru ditambahkan di `src/features/prayer/cities.ts`.

## Tahap pengembangan

| Tahap | Status |
|---|---|
| 1. Fondasi | Selesai |
| 2. Autentikasi dan onboarding | Selesai, kecuali email sendiri (SMTP) dan dokumen hukum |
| 3. Aplikasi inti | Selesai |
| 4. Al-Qur'an, doa, zikir, pengingat salat | Jadwal salat harian sudah ada, sisanya menyusul |
| 5. Kiblat, Hijriah, tilawah, Ramadan | Belum |
| 6. Badge, Pohon Bhakti, Academy, ruang keluarga | XP dan level sudah ada, sisanya menyusul |
| 7. Pengujian menyeluruh | Dilakukan di setiap tahap |
