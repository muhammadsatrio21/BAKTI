# Panduan pengelola: Kelas dan Sedekah

Semua langkah di sini dikerjakan di dashboard Supabase, lewat **SQL Editor**. Aplikasi sengaja tidak punya tombol untuk menyatakan pembayaran berhasil.

## Mode simulasi

Pesanan berjalan sebagai **simulasi** sampai dua hal ini terpenuhi:

1. rekening untuk metode itu sudah dikonfirmasi (`confirmed_at` terisi), dan
2. programnya sudah dibuka (`accepts_payments = true`).

Selama simulasi, nomor rekening dan QRIS tidak dikirim ke browser, dan tidak ada yang tercatat sebagai uang masuk. Pesanan yang dibuat saat simulasi tetap simulasi selamanya. Pendaftaran kelas sungguhan otomatis menggantikan percobaan simulasinya.

Poster asli memuat nomor rekening dan QRIS. Poster itu tetap bisa dibuka selama simulasi, jadi pastikan datanya benar secepatnya, atau ganti posternya bila keliru.

## Membuka pembayaran sungguhan

Pastikan dulu kepada penyelenggara: nominal, nama pemilik rekening, QRIS, dan siapa yang mencocokkan uang masuk.

**Transfer bank.** Nomor dari poster sudah tersimpan, tetapi belum dikonfirmasi. Periksa, perbaiki bila perlu, lalu:

```sql
update public.payment_accounts
  set bank_name = 'BSI', account_number = 'NOMOR-RESMI', holder = 'NAMA-RESMI', confirmed_at = now()
  where organizer_id = 'saudagar-tahfidz-20' and method = 'bank_transfer';
```

**QRIS.** Minta berkas gambar aslinya, jangan memotong dari poster. Simpan di `public/assets/payments/`, unggah ke GitHub, tunggu versi barunya online, lalu:

```sql
update public.payment_accounts
  set qris_image = '/assets/payments/NAMA-BERKAS.png', holder = 'NAMA-DI-QRIS', confirmed_at = now()
  where organizer_id = 'saudagar-tahfidz-20' and method = 'qris';
```

**Buka programnya**, satu per satu:

```sql
update public.programs set accepts_payments = true where id = 'sedekah-penghafal-quran';
update public.programs set accepts_payments = true where id = 'quranic-parenting';
```

Hanya metode yang sudah dikonfirmasi yang muncul sebagai pilihan. Jadi, transfer bisa dibuka lebih dulu tanpa menunggu QRIS.

Untuk menutup lagi, isi `false`.

## Notifikasi untuk pemeriksa

BHAKTI mengirim notifikasi ke HP pemeriksa setiap ada bukti pembayaran **sungguhan** yang baru. Simulasi tidak dikirim.

1. Daftarkan akun pemeriksa di **SQL Editor**. Emailnya harus sama dengan yang dipakai masuk ke BHAKTI:

   ```sql
   insert into private.payment_reviewers (user_id)
     select id from auth.users where email = 'EMAIL-PEMERIKSA';
   ```

2. Di HP, pemeriksa masuk ke BHAKTI, lalu menyalakan **Pengaturan > Notifikasi**. Keluar dari akun menghentikan notifikasinya.

Nominal dan nomor pesanan hanya tampil jika **Tampilkan judul pengingat** dinyalakan. Nama pembeli tidak pernah dikirim. Notifikasi bisa saja tidak sampai, jadi antrean tetap perlu dilihat sekali sehari.

Untuk menghentikannya: `delete from private.payment_reviewers;`

## Memeriksa pembayaran

1. Lihat antreannya:

   ```sql
   select * from private.orders_to_review;
   ```

2. Buka **Storage > bukti-pembayaran**, lalu cari berkas sesuai kolom `proof_path`.
3. Cocokkan dengan **mutasi rekening**, bukan hanya dengan gambar. Gambar bukti bisa dipalsukan.
4. Tulis hasilnya:

   ```sql
   -- Uangnya sudah masuk
   select private.review_order('BH-XXXXXXXX', true);
   -- Buktinya perlu diperbaiki. Alasannya dibaca pengguna.
   select private.review_order('BH-XXXXXXXX', false, 'Nominalnya belum terlihat.');
   ```

Pengembalian dana belum ada di aplikasi, jadi diurus langsung oleh penyelenggara.

## Penyaluran sedekah

Lihat pesanan yang sudah lunas beserta niatnya. Daftar ini juga memuat peserta kelas:

```sql
select * from private.paid_orders;
```

Setelah satu pesanan benar-benar disalurkan:

```sql
select private.mark_distributed('BH-XXXXXXXX', '2027-01-15');
```

Laporan untuk semua orang diisi terpisah. Jangan menulis nama anak penerima.

```sql
insert into public.distribution_reports (program_id, distributed_on, recipient, mushaf_count, book_count, package_count, note)
  values ('sedekah-penghafal-quran', '2027-01-15', 'Nama pesantren', 10, 5, 0, null);
```

## Jadwal dan tautan kelas

```sql
update public.class_sessions set starts_at = '2027-01-20 19:30+07'
  where program_id = 'quranic-parenting' and position = 1;
insert into public.class_access (program_id, position, url)
  values ('quranic-parenting', 1, 'https://zoom.us/j/...');
```

Tautan hanya terlihat oleh peserta yang pembayarannya sudah berhasil. Ganti tautannya bila tersebar.

## Belum diaktifkan

- **Kode unik.** Poster sedekah menyebut "005". Totalnya belum ditambah apa pun sampai aturannya disepakati.
- **Pengiriman buku.** Aplikasi belum meminta alamat, karena cara pengirimannya belum diketahui.
