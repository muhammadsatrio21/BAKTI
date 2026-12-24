/** Naikkan versinya setiap kali isi persetujuan di bawah berubah. */
export const CONSENT_VERSION = "2026-12-24.4";

/** Hal yang disetujui wali. Harus sesuai dengan data yang benar-benar disimpan. */
export const CONSENT_POINTS = [
  "Yang disimpan: nama, email, kelompok usia, pilihan pengaturan, misi yang diselesaikan, kebiasaan yang ditandai, serta tulisan anak: catatan kebaikan, jurnal, surat, kapsul waktu, catatan kenangan, dan catatan Ramadan.",
  "Foto dan rekaman suara anak di bawah 13 tahun hanya bisa disimpan jika kamu mengizinkannya di halaman Keluarga. Bawaannya tidak diizinkan.",
  "Jika anak menyalakan notifikasi, alamat notifikasi HP-nya disimpan dan pengingat dikirim lewat layanan milik browsernya. Judul pengingat tidak ikut dikirim kecuali dipilih.",
  "Yang bisa kamu lihat: jumlah misi selesai, jumlah hari aktif, dan catatan yang sengaja dibagikan anak.",
  "Jurnal, surat, kapsul waktu, kenangan, kebiasaan, dan catatan yang tidak dibagikan tetap menjadi milik pribadi anak. Kamu tidak bisa membukanya.",
  "Kelompok usia anak hanya bisa diganti olehmu di halaman Keluarga. Jika diganti menjadi 18 tahun ke atas, akunnya berdiri sendiri dan tidak lagi terhubung denganmu.",
  "Persetujuan bisa dicabut kapan saja di halaman Keluarga. Akun anak langsung terkunci setelah dicabut.",
];

export const normalizeCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** "ABCD2345" ditampilkan sebagai "ABCD-2345" agar mudah disalin. */
export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

export const validateCode = (value: string) =>
  normalizeCode(value).length === 8 ? undefined : "Kode terdiri dari 8 huruf atau angka.";
