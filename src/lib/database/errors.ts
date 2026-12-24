/** Kesalahan yang sengaja dikirim fungsi database (lihat supabase/migrations). */
const DATABASE_MESSAGES: Record<string, string> = {
  account_not_active: "Akunmu belum aktif. Selesaikan persetujuan wali lebih dulu.",
  code_not_needed: "Akun ini tidak memerlukan kode wali.",
  code_invalid: "Kode salah, sudah dipakai, atau kedaluwarsa. Minta anak membuat kode baru.",
  guardian_must_be_adult: "Hanya pengguna 18 tahun ke atas yang bisa menjadi wali.",
  guardian_required: "Kelompok usia akun ini hanya bisa diganti oleh walimu, lewat halaman Keluarga di akunnya.",
  has_children: "Kamu masih mendampingi akun anak. Cabut persetujuannya di halaman Keluarga lebih dulu.",
  age_invalid: "Pilih kelompok usia dari daftar.",
  not_guardian: "Anak ini sudah tidak terhubung dengan akunmu.",
  mission_not_available: "Misi ini sudah berganti. Muat ulang halaman untuk melihat misi terbaru.",
  no_replacement: "Belum ada misi pengganti lagi untuk hari ini.",
  date_out_of_range: "Pilih tanggal dalam 7 hari terakhir.",
  challenge_not_started: "Tantangan ini belum dimulai. Muat ulang halaman.",
  challenge_done_today: "Misi tantangan hari ini sudah selesai. Lanjutkan besok, ya.",
  capsule_not_draft: "Kapsul ini sudah terkunci atau dihapus. Muat ulang halaman.",
  capsule_empty: "Tulis pesanmu dulu sebelum mengunci kapsul.",
  capsule_date: "Pilih tanggal mulai besok, paling lama 50 tahun lagi.",
  capsule_not_ready: "Kapsul ini belum waktunya dibuka.",
  row_limit: "Jumlahnya sudah mencapai batas. Hapus yang tidak dipakai, lalu coba lagi.",
  daily_limit: "Catatanmu hari ini sudah sangat banyak. Lanjutkan besok, ya.",
};

export function getDatabaseErrorMessage(error: { message: string }): string {
  return DATABASE_MESSAGES[error.message] ?? "Belum bisa menyimpan. Periksa koneksi internetmu, lalu coba lagi.";
}
