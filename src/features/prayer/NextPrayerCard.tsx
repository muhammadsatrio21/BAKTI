"use client";

import { ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MosqueScene } from "@/components/brand/Illustrations";

type UpcomingPrayer = { name: string; clock: string; timestamp: number };

type NextPrayerCardProps = {
  /** Beberapa salat ke depan, supaya kartu berganti sendiri tanpa memuat ulang. */
  prayers: UpcomingPrayer[];
  city: string;
  /** Jam server saat halaman dibuat, agar tampilan awal browser sama persis. */
  now: number;
  /** Tautan ke jadwal lengkap. Kosongkan jika sudah berada di halaman jadwal. */
  href?: string;
};

function formatCountdown(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function NextPrayerCard({ prayers, city, now: initialNow, href }: NextPrayerCardProps) {
  const router = useRouter();
  const [now, setNow] = useState(initialNow);
  const next = prayers.find(({ timestamp }) => timestamp > now);
  const nextTimestamp = next?.timestamp;
  const initialTimestamp = prayers.find(({ timestamp }) => timestamp > initialNow)?.timestamp;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Waktu salat berganti: halaman diperbarui, supaya baris yang ditandai di jadwal ikut berpindah.
  useEffect(() => {
    if (nextTimestamp !== initialTimestamp) router.refresh();
  }, [nextTimestamp, initialTimestamp, router]);

  return (
    <section
      aria-label="Salat berikutnya"
      className="relative isolate min-h-52 overflow-hidden rounded-hero bg-linear-to-br from-hero-from to-hero-to p-5 text-on-hero shadow-card xl:p-7"
    >
      <MosqueScene className="absolute right-0 bottom-0 -z-10 h-full max-h-72 w-[52%] max-w-96" />
      <p className="font-heading text-lg font-semibold">Salat berikutnya</p>
      <p className="mt-1 font-heading text-[2.5rem] leading-none font-bold tracking-[-0.02em]">{next?.name ?? "Memuat"}</p>
      <p className="mt-2 text-on-hero-muted">
        {next && `Pukul ${next.clock}, `}
        {city}
      </p>
      <p
        role="timer"
        aria-label="Sisa waktu"
        className="mt-4 inline-flex items-center gap-2 rounded-button bg-gold px-3.5 py-1.5 font-heading text-xl font-bold text-on-gold tabular-nums"
      >
        <Clock aria-hidden size={20} />
        {next ? formatCountdown(next.timestamp - now) : "--:--:--"}
      </p>
      {href && (
        <Link
          href={href}
          className="group mt-2 flex min-h-11 w-fit items-center gap-1 rounded-md pr-2 font-semibold underline-offset-4 outline-offset-0 hover:underline focus-visible:outline-gold"
        >
          Jadwal lengkap
          <ChevronRight aria-hidden size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      )}
    </section>
  );
}
