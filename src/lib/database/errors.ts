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
  row_limit: "Jumlahnya sudah mencapai batas. Hapus yang tidak dipakai, lalu coba lagi.",
  reminder_missing: "Pengingat ini sudah tidak tersedia. Muat ulang halaman.",
  snooze_invalid: "Pilih lama penundaan dari daftar.",
  snooze_too_late: "Jam barunya melewati tengah malam. Pilih waktu yang lebih singkat, atau ubah jadwalnya.",
  daily_limit: "Catatanmu hari ini sudah sangat banyak. Lanjutkan besok, ya.",
  appreciation_limit: "Kamu sudah mengirim banyak apresiasi hari ini. Lanjutkan besok, ya.",
  family_needs_guardian: "Minta walimu menambahkanmu ke Ruang Keluarga lewat akunnya.",
  already_in_family: "Akun ini sudah berada di sebuah Ruang Keluarga. Keluar dari sana lebih dulu.",
  family_full: "Ruang Keluarga sudah berisi 20 anggota.",
  family_code_invalid: "Kode salah, sudah dipakai, atau kedaluwarsa. Minta kode baru kepada pengundangmu.",
  not_family_owner: "Hanya pengelola yang bisa mengundang anggota.",
  no_family: "Buat atau masuk ke Ruang Keluarga lebih dulu.",
  member_not_found: "Anggota ini sudah tidak ada, atau hanya bisa dikeluarkan oleh pengelola dan walinya.",
  family_item_missing: "Data ini sudah tidak tersedia. Muat ulang halaman.",
};

export function getDatabaseErrorMessage(error: { message: string }): string {
  return DATABASE_MESSAGES[error.message] ?? "Belum bisa menyimpan. Periksa koneksi internetmu, lalu coba lagi.";
}
