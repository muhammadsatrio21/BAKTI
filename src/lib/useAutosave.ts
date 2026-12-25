"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const DELAY = 1500;

export type SaveStatus = "idle" | "saving" | "saved" | "failed";

/**
 * Menyimpan sesaat setelah pengguna berhenti mengetik. Permintaan dikirim satu per satu,
 * jadi tulisan lama tidak mungkin menimpa yang baru.
 */
export function useAutosave(value: string, save: (value: string) => Promise<{ error?: string }>, isEnabled = true) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string>();
  const saved = useRef(value);
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));

  /** `true` jika tulisan terakhir sudah aman. */
  const saveNow = useCallback(
    (isForced = false) => {
      queue.current = queue.current.then(async () => {
        if (value === saved.current && !isForced) return true;
        setStatus("saving");
        const result = await save(value).catch(() => ({ error: "Belum tersimpan. Periksa koneksi internetmu." }));
        if (!result.error) saved.current = value;
        setError(result.error);
        setStatus(result.error ? "failed" : "saved");
        return !result.error;
      });
      return queue.current;
    },
    [value, save],
  );

  useEffect(() => {
    if (!isEnabled) return;
    const timer = setTimeout(() => saveNow(), DELAY);
    return () => clearTimeout(timer);
  }, [saveNow, isEnabled]);

  // Ketikan terakhir tetap dikirim saat halaman ditinggalkan atau aplikasi disembunyikan.
  const flush = useRef<() => void>(undefined);
  useEffect(() => {
    flush.current = () => isEnabled && void saveNow();
  }, [saveNow, isEnabled]);
  useEffect(() => {
    const onHide = () => document.visibilityState === "hidden" && flush.current?.();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      flush.current?.();
    };
  }, []);

  return { status, error, saveNow };
}
