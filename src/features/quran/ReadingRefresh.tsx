"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

let latestSave: Promise<unknown> | undefined;

/** Dipanggil halaman bacaan setiap kali posisi disimpan. */
export function trackSave(saving: Promise<unknown>) {
  latestSave = saving;
}

/** Memuat ulang data halaman jika posisi bacaan baru saja berubah, misalnya setelah menekan tombol kembali di HP. */
export function ReadingRefresh() {
  const router = useRouter();
  useEffect(() => {
    if (!latestSave) return;
    let isActive = true;
    void latestSave.then(() => {
      if (!isActive) return;
      latestSave = undefined;
      router.refresh();
    });
    return () => {
      isActive = false;
    };
  }, [router]);
  return null;
}
