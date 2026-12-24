"use client";

import { CircleCheck, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

/** Cukup lama untuk dibaca. Berhenti menghitung selama disorot atau difokus. */
const VISIBLE_MS = 5000;

const ToastContext = createContext<((message: string) => void) | null>(null);

/** Menampilkan kabar singkat bahwa sesuatu berhasil. Kesalahan tetap ditulis di dekat tombolnya, bukan di sini. */
export function useToast() {
  const show = useContext(ToastContext);
  if (!show) throw new Error("useToast harus dipakai di dalam <ToastProvider>.");
  return show;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string }>();
  const [isPaused, setIsPaused] = useState(false);

  const show = useCallback((message: string) => {
    setIsPaused(false);
    setToast((current) => ({ id: (current?.id ?? 0) + 1, message }));
  }, []);

  useEffect(() => {
    if (!toast || isPaused) return;
    const timer = setTimeout(() => setToast(undefined), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, isPaused]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Wadahnya selalu ada, supaya pembaca layar mengumumkan isi yang baru masuk. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(80px+env(safe-area-inset-bottom))] z-30 flex justify-center px-4 md:bottom-6 md:justify-end md:px-(--gutter)"
      >
        {toast && (
          <div
            key={toast.id}
            onPointerEnter={() => setIsPaused(true)}
            onPointerLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-center gap-3 rounded-card border border-line bg-primary-soft py-1.5 pr-1.5 pl-4 font-semibold shadow-soft"
          >
            <CircleCheck aria-hidden size={22} className="shrink-0 animate-pop text-link" />
            <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              aria-label="Tutup pemberitahuan"
              onClick={() => setToast(undefined)}
              className="grid size-11 shrink-0 place-items-center rounded-input text-link hover:bg-surface"
            >
              <X aria-hidden size={19} />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Untuk halaman yang dibuka setelah menyimpan, misalnya `/journal?tersimpan=ya`.
 * Penandanya dihapus dari alamat, jadi kabarnya tidak muncul lagi saat halaman dimuat ulang.
 */
export function SavedToast({ message }: { message: string }) {
  const show = useToast();
  const hasSaved = useSearchParams().has("tersimpan");
  useEffect(() => {
    if (!hasSaved) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("tersimpan");
    window.history.replaceState(null, "", url);
    show(message);
  }, [hasSaved, message, show]);
  return null;
}
