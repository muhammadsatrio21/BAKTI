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
  memory_files: "Berkas ini tidak bisa dipakai. Pilih berkas lain, ya.",
  memory_date: "Pilih tanggal hari ini atau sebelumnya.",
  memory_upload: "Unggahan belum lengkap. Periksa koneksi internetmu, lalu coba lagi.",
  memory_pending: "Masih ada unggahan yang belum selesai. Coba lagi dalam dua jam.",
  memory_quota: "Ruang penyimpananmu sudah penuh. Hapus kenangan yang tidak diperlukan, lalu coba lagi.",
  media_not_allowed: "Foto dan suara bisa dipakai setelah walimu mengizinkannya di halaman Keluarga.",
  media_consent: "Centang persetujuan orang yang ada di dalamnya.",
  ai_not_allowed: "Sahabat Bhakti AI belum dibuka untuk akunmu.",
  ai_not_accepted: "Setujui penjelasan penggunaan AI lebih dulu. Muat ulang halaman.",
  ai_too_fast: "Pertanyaannya terlalu cepat. Tunggu satu menit, lalu coba lagi.",
  ai_daily: "Kamu sudah bertanya 30 kali dalam 24 jam terakhir. Lanjutkan besok, ya.",
  ai_busy: "Sahabat Bhakti AI sedang sangat ramai. Coba lagi beberapa jam lagi.",
  row_limit: "Jumlahnya sudah mencapai batas. Hapus yang tidak dipakai, lalu coba lagi.",
  daily_limit: "Catatanmu hari ini sudah sangat banyak. Lanjutkan besok, ya.",
};

export function getDatabaseErrorMessage(error: { message: string }): string {
  return DATABASE_MESSAGES[error.message] ?? "Belum bisa menyimpan. Periksa koneksi internetmu, lalu coba lagi.";
}
