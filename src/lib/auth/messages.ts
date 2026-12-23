import type { AuthError } from "@supabase/supabase-js";

/** Mengubah kesalahan umum dari Supabase menjadi pesan yang ramah. */
export function getCommonErrorMessage(error: AuthError): string {
  switch (error.code) {
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.";
    case "weak_password":
      return "Kata sandi ini mudah ditebak. Pilih kata sandi lain yang lebih panjang.";
    case "same_password":
      return "Pakai kata sandi yang berbeda dari sebelumnya.";
    case "user_already_exists":
    case "email_exists":
      return "Email ini sudah terdaftar. Silakan masuk, atau pakai email lain.";
    case "email_address_invalid":
      return "Email ini tidak dapat digunakan. Periksa penulisannya atau pakai email lain.";
    // Layanan email bawaan Supabase hanya mengirim ke anggota tim project. Solusinya: pasang SMTP sendiri.
    case "email_address_not_authorized":
      return "Kami belum bisa mengirim email ke alamat ini. Coba lagi nanti atau hubungi pengelola BHAKTI.";
    default:
      return "Layanan sedang bermasalah. Periksa koneksi internetmu, lalu coba lagi.";
  }
}

/** Pesan yang dikirim lewat alamat halaman, misalnya /login?status=keluar. */
export const PAGE_NOTICES = {
  "sandi-diperbarui": { tone: "success", text: "Kata sandi baru tersimpan. Silakan masuk." },
  "akun-dihapus": { tone: "success", text: "Akunmu dan seluruh datanya sudah dihapus." },
  "tautan-tidak-valid": {
    tone: "error",
    text: "Tautan sudah kedaluwarsa atau pernah dipakai. Minta tautan baru untuk melanjutkan.",
  },
  "verifikasi-gagal": {
    tone: "error",
    text: "Tautan verifikasi tidak bisa dipakai. Jika emailmu sudah terverifikasi, silakan masuk. Jika belum, daftar lagi dengan email yang sama.",
  },
  "sesi-berakhir": { tone: "notice", text: "Sesimu sudah berakhir. Silakan masuk lagi." },
} as const;

export function getPageNotice(status: string | string[] | undefined) {
  return typeof status === "string" && Object.hasOwn(PAGE_NOTICES, status)
    ? PAGE_NOTICES[status as keyof typeof PAGE_NOTICES]
    : null;
}
