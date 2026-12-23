/**
 * Aturan validasi formulir autentikasi.
 * Dipakai di browser (umpan balik cepat) dan di server (pemeriksaan sebenarnya).
 * Setiap fungsi mengembalikan pesan kesalahan, atau `undefined` jika valid.
 */

export const PASSWORD_MIN_LENGTH = 8;
/** Batas bcrypt, algoritma pengacak kata sandi yang dipakai Supabase Auth. */
const PASSWORD_MAX_BYTES = 72;
const NAME_MAX_LENGTH = 80;
const EMAIL_MAX_LENGTH = 254;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export type Validator = (value: string) => string | undefined;

export const normalizeEmail = (value: string) => value.trim().toLowerCase();
export const normalizeName = (value: string) => value.trim().replace(/\s+/g, " ");

export const validateEmail: Validator = (value) => {
  const email = normalizeEmail(value);
  if (!email) return "Isi alamat email.";
  if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
    return "Tulis email dengan format seperti nama@contoh.com.";
  }
};

export const validateName: Validator = (value) => {
  const name = normalizeName(value);
  if (!name) return "Isi nama lengkap.";
  if (name.length < 2) return "Nama minimal 2 huruf.";
  if (name.length > NAME_MAX_LENGTH) return `Nama maksimal ${NAME_MAX_LENGTH} huruf.`;
  if (!/^[\p{L}\p{M}][\p{L}\p{M}\s.,'’`-]*$/u.test(name)) return "Nama hanya boleh berisi huruf dan tanda baca nama.";
};

/** Untuk login: cukup tidak kosong, karena kebijakan bisa berubah setelah akun dibuat. */
export const validateCurrentPassword: Validator = (value) => {
  if (!value) return "Isi kata sandi.";
};

/** Untuk register dan reset: kebijakan kata sandi BHAKTI. */
export const validateNewPassword: Validator = (value) => {
  if (!value) return "Buat kata sandi.";
  if (value.length < PASSWORD_MIN_LENGTH) return `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter.`;
  if (!/\p{L}/u.test(value) || !/\d/.test(value)) return "Gabungkan huruf dan angka.";
  if (new TextEncoder().encode(value).length > PASSWORD_MAX_BYTES) return "Kata sandi terlalu panjang.";
};

export type PasswordStrength = { score: 1 | 2 | 3; label: "Lemah" | "Cukup" | "Kuat" };

/** Perkiraan sederhana. Panjang kata sandi lebih berpengaruh daripada simbol. */
export function getPasswordStrength(value: string): PasswordStrength | null {
  if (!value) return null;
  if (validateNewPassword(value) || new Set(value).size < 5) return { score: 1, label: "Lemah" };

  const variety = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((pattern) => pattern.test(value)).length;
  if (value.length >= 14 || (value.length >= 10 && variety >= 3)) return { score: 3, label: "Kuat" };
  return { score: 2, label: "Cukup" };
}
