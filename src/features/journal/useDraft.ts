"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveDraft } from "./actions";

const DELAY = 1500;

export type DraftStatus = "idle" | "saving" | "saved" | "failed";

/**
 * Menyimpan tulisan sesaat setelah pengguna berhenti mengetik, dan langsung saat kolomnya ditinggalkan.
 * `isEnabled` dimatikan selama jurnal dikirim, supaya draf tidak muncul lagi setelah jurnalnya tersimpan.
 */
export function useDraft(body: string, isEnabled: boolean) {
  const [status, setStatus] = useState<DraftStatus>("idle");
  const saved = useRef(body);

  const save = useCallback(async () => {
    if (!isEnabled || body === saved.current) return;
    const previous = saved.current;
    saved.current = body;
    setStatus("saving");
    const isSaved = await saveDraft(body).then(
      ({ error }) => !error,
      () => false,
    );
    // Yang gagal dicoba lagi pada ketikan berikutnya.
    if (!isSaved && saved.current === body) saved.current = previous;
    setStatus(isSaved ? "saved" : "failed");
  }, [body, isEnabled]);

  useEffect(() => {
    const timer = setTimeout(save, DELAY);
    return () => clearTimeout(timer);
  }, [save]);

  // Ketikan terakhir tetap dikirim saat halaman ditinggalkan atau aplikasi disembunyikan.
  const flush = useRef<() => void>(undefined);
  const wasSent = useRef(false);
  useEffect(() => {
    flush.current = save;
    if (!isEnabled) wasSent.current = true;
  }, [save, isEnabled]);
  useEffect(() => {
    const onHide = () => document.visibilityState === "hidden" && flush.current?.();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      // Jurnal yang baru dikirim sudah tersimpan, jadi drafnya tidak boleh muncul lagi.
      if (!wasSent.current) flush.current?.();
    };
  }, []);

  return { status, saveNow: save };
}
