import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { SproutScene } from "@/components/brand/Illustrations";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getLevel } from "./config";

type JourneyCardProps = {
  totalXp: number;
  /** Ringkasan di bawah XP, misalnya "1 dari 3 misi selesai". */
  summary?: string;
  /** "hero" = kartu hijau tua, dipakai saat kartu jadwal salat tidak tampil. */
  tone?: "soft" | "hero";
  className?: string;
};

export function JourneyCard({ totalXp, summary, tone = "soft", className = "" }: JourneyCardProps) {
  const level = getLevel(totalXp);
  const isHero = tone === "hero";

  return (
    <section
      aria-label="Perjalanan Bhakti"
      className={`relative isolate flex flex-col items-start justify-center overflow-hidden rounded-hero p-5 shadow-card xl:p-6 ${
        isHero ? "bg-linear-to-br from-hero-from to-hero-to text-on-hero" : "border border-line bg-primary-soft"
      } ${className}`}
    >
      <SproutScene level={level.number} className="absolute right-0 bottom-0 -z-10 h-full max-h-56 w-[44%] max-w-64" />
      <div className="max-w-[64%]">
        <p className="font-heading text-[2rem] leading-none font-bold tracking-[-0.02em]">{totalXp} XP</p>
        <p className="mt-2 font-semibold">
          Level {level.number}: {level.name}
        </p>
        {summary && <p className={`text-[0.9375rem] ${isHero ? "text-on-hero-muted" : "text-muted"}`}>{summary}</p>}
      </div>
      <ProgressBar
        percent={level.percent}
        label={`Kemajuan level ${level.name}`}
        tone={isHero ? "hero" : "default"}
        className="mt-4 w-[58%]"
      />
      <p className={`mt-2 max-w-[58%] text-sm ${isHero ? "text-on-hero-muted" : "text-muted"}`}>
        {level.next ? `${level.next.minXp - totalXp} XP lagi menuju ${level.next.name}` : "Kamu sudah di level tertinggi"}
      </p>
      <Link
        href="/missions/journey"
        className={`group mt-1 -mb-2 inline-flex min-h-11 items-center gap-1 rounded-md font-semibold underline-offset-4 hover:underline ${
          isHero ? "" : "text-link"
        }`}
      >
        Lihat perjalanan
        <ChevronRight aria-hidden size={18} className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}
