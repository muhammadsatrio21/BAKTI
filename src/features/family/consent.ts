/** Naikkan versinya setiap kali isi persetujuan di bawah berubah. */
export const CONSENT_VERSION = "2026-12-24.2";

/** Hal yang disetujui wali. Harus sesuai dengan data yang benar-benar disimpan. */
export const CONSENT_POINTS = [
  "Yang disimpan: nama, email, kelompok usia, pilihan pengaturan, misi dan pelajaran yang diselesaikan, serta catatan kebaikan yang ditulis anak.",
  "Jika anak membaca Al-Qur'an atau memakai tasbih, tersimpan juga posisi bacaan, ayat yang ditandai, dan hitungan terakhirnya.",
  "Jika anak mengisi Bhakti Care, tersimpan juga pengingat (termasuk nama obat), nomor telepon keluarga, dan catatan perhatian.",
  "Jika anak menyalakan notifikasi, alamat notifikasi HP-nya disimpan dan pengingat dikirim lewat layanan milik browsernya. Judul pengingat tidak ikut dikirim kecuali dipilih.",
  "Yang bisa kamu lihat: jumlah misi selesai, jumlah hari aktif, dan catatan yang sengaja dibagikan anak.",
  "Bacaan Al-Qur'an, tasbih, isi Bhakti Care, dan catatan yang tidak dibagikan tetap menjadi milik pribadi anak.",
  "Persetujuan bisa dicabut kapan saja di halaman Keluarga. Akun anak langsung terkunci setelah dicabut.",
];

export const normalizeCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** "ABCD2345" ditampilkan sebagai "ABCD-2345" agar mudah disalin. */
export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

export const validateCode = (value: string) =>
  normalizeCode(value).length === 8 ? undefined : "Kode terdiri dari 8 huruf atau angka.";
