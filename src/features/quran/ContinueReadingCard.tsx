import { QuranScene } from "@/components/brand/QuranScene";
import Link from "next/link";
import { SURAHS, getAyahHref } from "./catalog";
import type { ReadingProgress } from "./queries";
import { ReadingRefresh } from "./ReadingRefresh";

/** Kartu utama halaman Ibadah: kembali ke ayat terakhir, atau mulai dari Al-Fatihah. */
export function ContinueReadingCard({ last }: { last?: ReadingProgress }) {
  const surah = SURAHS[(last?.surah ?? 1) - 1];
  return (
    <section
      aria-label={last ? "Lanjutkan membaca" : "Mulai membaca"}
      className="relative isolate min-h-48 overflow-hidden rounded-hero bg-linear-to-br from-hero-from to-hero-to p-5 text-on-hero shadow-card xl:p-7"
    >
      <ReadingRefresh />
      <QuranScene className="absolute right-0 bottom-0 -z-10 h-[88%] w-[52%] max-w-64" />
      <p className="font-heading text-lg font-semibold">{last ? "Lanjutkan membaca" : "Mulai membaca"}</p>
      <p className="mt-1 max-w-[70%] font-heading text-[1.875rem] leading-tight font-bold tracking-[-0.02em] break-words">
        {surah.name}
      </p>
      <p className="mt-1 text-on-hero-muted">
        {last ? `Ayat ${last.ayah} dari ${surah.ayahCount}` : `${surah.ayahCount} ayat`}
      </p>
      <Link
        href={getAyahHref(surah.number, last?.ayah ?? 1)}
        className="mt-4 inline-flex min-h-12 items-center rounded-button bg-gold px-7 font-heading font-semibold text-on-gold transition-transform active:scale-[0.97] focus-visible:outline-gold"
      >
        Baca
      </Link>
    </section>
  );
}
