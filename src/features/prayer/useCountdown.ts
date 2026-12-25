"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export function formatCountdown(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

/**
 * Waktu berikutnya dan sisa waktunya. Berganti sendiri saat waktunya lewat, lalu halamannya diperbarui
 * supaya bagian lain ikut berpindah.
 * `initialNow` adalah jam server saat halaman dibuat, agar tampilan awal browser sama persis.
 */
export function useCountdown<T extends { timestamp: number }>(moments: T[], initialNow: number) {
  const router = useRouter();
  const [now, setNow] = useState(initialNow);
  const next = moments.find(({ timestamp }) => timestamp > now);
  const nextTimestamp = next?.timestamp;
  const initialTimestamp = moments.find(({ timestamp }) => timestamp > initialNow)?.timestamp;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (nextTimestamp !== initialTimestamp) router.refresh();
  }, [nextTimestamp, initialTimestamp, router]);

  return { next, remaining: next ? formatCountdown(next.timestamp - now) : "--:--:--" };
}
