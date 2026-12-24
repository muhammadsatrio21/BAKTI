import { unstable_rethrow } from "next/navigation";
import type { FormState } from "@/lib/auth/actions";

export const ACTION_FAILED =
  "Belum berhasil. Periksa koneksi internetmu, lalu coba lagi. Jika masih gagal, muat ulang halaman.";

/**
 * Menjalankan aksi server dari tombol. Jika sinyal terputus, yang kembali adalah pesan kesalahan.
 * Tanpa ini, seluruh halaman diganti layar kesalahan dan tulisan yang belum tersimpan ikut hilang.
 */
export async function tryAction<T extends { error?: string } | void>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    // Perpindahan halaman dari server juga dikirim sebagai error, dan harus diteruskan ke Next.js.
    unstable_rethrow(error);
    return { error: ACTION_FAILED } as T;
  }
}

/** Sama seperti `tryAction`, untuk aksi yang dipakai formulir. */
export const tryFormAction =
  <State extends FormState>(action: (previous: State, formData: FormData) => Promise<State>) =>
  async (previous: State, formData: FormData): Promise<State> => {
    try {
      return await action(previous, formData);
    } catch (error) {
      unstable_rethrow(error);
      return { status: "error", message: ACTION_FAILED } as State;
    }
  };
