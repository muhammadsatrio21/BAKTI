"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { saveReadingPosition } from "./actions";
import { trackSave } from "./ReadingRefresh";

const SAVE_DELAY = 1200;

export const getAyahId = (ayah: number) => `ayat-${ayah}`;

export const TOOLBAR_ID = "alat-bacaan";

/** Tinggi alat bacaan yang menempel di atas layar. Tingginya berubah saat panel tampilan dibuka. */
const getToolbarHeight = () => document.getElementById(TOOLBAR_ID)?.offsetHeight ?? 0;

/** Menaruh ayat tepat di bawah alat bacaan, supaya tidak tertutup. */
export function scrollToAyah(ayah: number) {
  const element = document.getElementById(getAyahId(ayah));
  if (element) window.scrollBy({ top: element.getBoundingClientRect().top - getToolbarHeight() });
}

function findCurrentAyah(count: number): number {
  const page = document.documentElement;
  const canScroll = page.scrollHeight > window.innerHeight + 4;
  // Di ujung bawah, ayat-ayat terakhir yang pendek tidak pernah mencapai garis baca.
  if (canScroll && window.scrollY + window.innerHeight >= page.scrollHeight - 4) return count;

  // Ayat yang sudah melewati garis sedikit di bawah alat bacaan dianggap sedang dibaca.
  const readingLine = getToolbarHeight() + 100;
  let low = 1;
  let high = count;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const top = document.getElementById(getAyahId(middle))?.getBoundingClientRect().top ?? 0;
    if (top <= readingLine) low = middle;
    else high = middle - 1;
  }
  return low;
}

/** Mengikuti ayat yang sedang dibaca dan menyimpannya setelah pengguna berhenti menggulir. */
export function useReadingPosition(surah: number, count: number, initialLastAyah?: number) {
  // Nilai awal saja. Jika server mengirim ulang halaman, posisi layar tidak boleh ikut melompat.
  const [lastAyah] = useState(initialLastAyah);
  const [current, setCurrent] = useState(1);
  const [error, setError] = useState<string>();
  const currentRef = useRef(1);

  const save = useCallback(async () => {
    const saving = saveReadingPosition(surah, currentRef.current).catch(() => ({
      error: "Posisi bacaan belum tersimpan. Periksa koneksi internetmu.",
    }));
    trackSave(saving);
    const result = await saving;
    setError(result.error);
  }, [surah]);

  // Memakai layout effect supaya berhenti sebelum halaman berikutnya digulir ke atas dan mengacaukan posisi.
  useLayoutEffect(() => {
    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    let isTracking = false;
    let isEnded = false;

    const flush = () => {
      if (saveTimer === undefined) return;
      clearTimeout(saveTimer);
      saveTimer = undefined;
      void save();
    };
    const scheduleSave = (delay: number) => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(flush, delay);
    };
    const update = () => {
      frame = 0;
      const ayah = findCurrentAyah(count);
      if (ayah === currentRef.current) return;
      currentRef.current = ayah;
      setCurrent(ayah);
      if (isTracking) scheduleSave(SAVE_DELAY);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };

    const linked = Number(/^#ayat-(\d{1,3})$/.exec(window.location.hash)?.[1]);
    if (linked) scrollToAyah(linked);

    // Tinggi ayat berubah setelah font Arab selesai diunduh, jadi posisinya dirapikan sekali lagi.
    void document.fonts.ready.then(() => {
      if (isEnded) return;
      if (linked && Math.abs(findCurrentAyah(count) - linked) <= 1) scrollToAyah(linked);
      currentRef.current = findCurrentAyah(count);
      setCurrent(currentRef.current);
      isTracking = true;
      // Membuka surah dari awal tidak langsung menimpa posisi lama. Posisi baru dicatat setelah halaman digulir.
      if (linked || !lastAyah) scheduleSave(linked ? SAVE_DELAY : 5000);
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    return () => {
      isEnded = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
  }, [count, lastAyah, save]);

  return { current, lastAyah, error, retry: save };
}
