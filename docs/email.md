# Email lupa kata sandi

Email bawaan Supabase hanya terkirim ke anggota tim project. Supaya semua pengguna bisa mengatur ulang kata sandi, Supabase perlu dihubungkan ke layanan pengirim email (SMTP). Kode aplikasi tidak perlu diubah.

| Tahap | Layanan | Alasan |
|---|---|---|
| Sekarang, belum punya domain | Akun Gmail khusus BHAKTI | Gratis, bisa langsung dipakai, sampai sekitar 500 penerima per 24 jam |
| Setelah domain dibeli | Brevo, Resend, atau sejenisnya, dengan pengirim dari domain sendiri | Lebih tepercaya dan tidak bergantung pada satu akun Gmail |

Gmail tidak dirancang untuk aplikasi besar, dan Google bisa memblokir pengiriman yang dianggap mencurigakan. Brevo tanpa domain juga kurang cocok, karena alamat pengirimnya diganti menjadi alamat acak milik Brevo.

## 1. Siapkan akun Gmail

1. Buat akun Gmail **baru** khusus BHAKTI. Alamatnya akan terlihat oleh pengguna.
2. Nyalakan **Verifikasi 2 Langkah** di <https://myaccount.google.com/security>.
3. Buka <https://myaccount.google.com/apppasswords>, beri nama `BHAKTI`, lalu ketuk **Buat**.
4. Salin 16 huruf yang muncul. Itu *sandi aplikasi*. Jangan menaruhnya di kode, di GitHub, atau di chat.

## 2. Hubungkan ke Supabase

Buka [Authentication > SMTP Settings](https://supabase.com/dashboard/project/hmpqqsiydwzfiiphrjyi/auth/smtp), nyalakan **custom SMTP**, lalu isi:

| Kolom | Isi |
|---|---|
| Sender email | alamat Gmail khusus tadi |
| Sender name | `BHAKTI` |
| Host | `smtp.gmail.com` |
| Port | `465` |
| Username | alamat Gmail khusus tadi |
| Password | 16 huruf sandi aplikasi, tanpa spasi |

Setelah disimpan, Supabase membatasi 30 email per jam. Batas ini bisa diubah di [Rate Limits](https://supabase.com/dashboard/project/hmpqqsiydwzfiiphrjyi/auth/rate-limits).

## 3. Atur alamat aplikasi

Buka [URL Configuration](https://supabase.com/dashboard/project/hmpqqsiydwzfiiphrjyi/auth/url-configuration):

- **Site URL**: `https://bhakticare.vercel.app`
- **Redirect URLs**: tambahkan `https://bhakticare.vercel.app/**`

## 4. Pasang isi email

Buka [Email Templates](https://supabase.com/dashboard/project/hmpqqsiydwzfiiphrjyi/auth/templates), pilih **Reset password**, lalu:

- **Subject**: `Atur ulang kata sandi BHAKTI`
- **Body**: tempel seluruh isi [`supabase/templates/reset-password.html`](../supabase/templates/reset-password.html)

Template ini membuat tautannya bisa dibuka di perangkat mana pun, tidak harus di browser yang meminta.

## 5. Uji

1. Daftar di BHAKTI dengan email yang **bukan** anggota tim Supabase.
2. Keluar, buka **Lupa kata sandi**, lalu masukkan email itu.
3. Buka emailnya, ketuk tautannya, buat kata sandi baru, lalu masuk.

Jika email tidak datang, periksa folder spam, lalu lihat [Logs > Auth](https://supabase.com/dashboard/project/hmpqqsiydwzfiiphrjyi/logs/auth-logs).
