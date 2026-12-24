import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { SproutScene } from "@/components/brand/Illustrations";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getLevel } from "./config";
import { LevelUp } from "./LevelUp";

type JourneyCardProps = {
  totalXp: number;
  /** Ringkasan di bawah XP, misalnya "1 dari 3 misi selesai". */
  summary?: string;
  /** "hero" = kartu hijau tua, dipakai saat kartu jadwal salat tidak tampil. */
  tone?: "soft" | "hero";
};

export function JourneyCard({ totalXp, summary, tone = "soft" }: JourneyCardProps) {
  const level = getLevel(totalXp);
  const isHero = tone === "hero";
  const mutedClass = isHero ? "text-on-hero-muted" : "text-muted";

  return (
    <section
      aria-labelledby="perjalanan"
      className={`relative isolate flex h-full flex-col items-start justify-center overflow-hidden rounded-hero p-5 shadow-card xl:p-6 ${
        isHero
          ? "ring-1 ring-hero-border bg-linear-to-br from-hero-from to-hero-to text-on-hero"
          : "border border-line bg-primary-soft"
      }`}
    >
      <SproutScene level={level.number} className="absolute right-0 bottom-0 -z-10 h-full max-h-56 w-[44%] max-w-64" />
      <h2 id="perjalanan" className="font-heading text-lg font-semibold">
        Perjalanan Bhakti
      </h2>
      <div className="max-w-[64%]">
        <p className="mt-1.5 font-heading text-[2rem] leading-none font-bold tracking-[-0.02em]">{totalXp} XP</p>
        <p className="mt-2 font-semibold">
          Level {level.number}: {level.name}
        </p>
        {summary && <p className={`text-[0.9375rem] ${mutedClass}`}>{summary}</p>}
      </div>
      <ProgressBar
        percent={level.percent}
        label={`Kemajuan level ${level.name}`}
        tone={isHero ? "hero" : "default"}
        className="mt-3 w-[58%]"
      />
      <p className={`mt-2 max-w-[58%] text-sm ${mutedClass}`}>
        {level.next ? `${level.next.minXp - totalXp} XP lagi menuju ${level.next.name}` : "Kamu sudah di level tertinggi"}
      </p>
      <Link
        href="/missions/journey"
        className={`group mt-1 -mb-2 inline-flex min-h-11 items-center gap-1 rounded-md font-semibold underline-offset-4 hover:underline ${
          isHero ? "focus-visible:outline-gold" : "text-link"
        }`}
      >
        Lihat perjalanan
        <ChevronRight aria-hidden size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </Link>
      <LevelUp level={level.number} name={level.name} />
    </section>
  );
}
