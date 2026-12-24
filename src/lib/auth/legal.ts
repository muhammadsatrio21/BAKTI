type Operator = {
  /** Nama orang atau badan yang bertanggung jawab atas BHAKTI. Tampil untuk umum. */
  name: string;
  /** Email kontak. Tampil untuk umum, jadi jangan memakai email pribadi. */
  email: string;
  /** Layanan yang mengirim email reset kata sandi, misalnya "Google (Gmail)". */
  emailProvider: string;
};

/**
 * Pengelola BHAKTI. Selama `null`, kedua dokumen tampil sebagai draf dan
 * belum ditautkan dari aplikasi. Setelah diisi, tautannya aktif otomatis.
 */
export const LEGAL_OPERATOR: Operator | null = null as Operator | null;

/** Ganti setiap kali isi dokumen berubah. Ikut tercatat saat pengguna mendaftar. */
export const LEGAL_VERSION = "2026-12-24";

export const LEGAL_PATHS = { terms: "/syarat-ketentuan", privacy: "/kebijakan-privasi" } as const;

export const isLegalPublished = LEGAL_OPERATOR !== null;
