"use client";

import { Clock } from "lucide-react";
import type { ReactNode } from "react";
import { MosqueScene } from "@/components/brand/Illustrations";
import { useCountdown } from "@/features/prayer/useCountdown";
import type { Moment } from "./config";

type HeroFrameProps = { eyebrow: string; title: string; children?: ReactNode };

/** Kartu hijau dengan masjid di malam hari. */
export function RamadanHeroFrame({ eyebrow, title, children }: HeroFrameProps) {
  return (
    <section className="relative isolate min-h-52 overflow-hidden rounded-hero bg-linear-to-br from-hero-from to-hero-to p-5 text-on-hero shadow-card xl:p-7">
      <MosqueScene className="absolute right-0 bottom-0 -z-10 h-full max-h-72 w-[52%] max-w-96" />
      <p className="font-heading text-lg font-semibold">{eyebrow}</p>
      <h2 className="mt-1 max-w-[62%] font-heading text-[2rem] leading-tight font-bold tracking-[-0.02em]">{title}</h2>
      {children}
    </section>
  );
}

const TITLES: Record<string, string> = { Imsak: "Menuju imsak", Subuh: "Menuju Subuh", Berbuka: "Menuju berbuka" };

type FastingHeroProps = { eyebrow: string; moments: Moment[]; city: string; now: number };

/** Hitung mundur ke imsak, Subuh, atau berbuka. */
export function FastingHero({ eyebrow, moments, city, now }: FastingHeroProps) {
  const { next, remaining } = useCountdown(moments, now);
  return (
    <RamadanHeroFrame eyebrow={eyebrow} title={next ? TITLES[next.label] : "Ramadan selesai"}>
      <p className="mt-2 text-on-hero-muted">
        {next && `Pukul ${next.clock}, `}
        {city}
      </p>
      {next && (
        <p
          role="timer"
          aria-label="Sisa waktu"
          className="mt-4 inline-flex items-center gap-2 rounded-button bg-gold px-3.5 py-1.5 font-heading text-xl font-bold text-on-gold tabular-nums"
        >
          <Clock aria-hidden size={20} />
          {remaining}
        </p>
      )}
    </RamadanHeroFrame>
  );
}
