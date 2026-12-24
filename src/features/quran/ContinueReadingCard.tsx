import { LinkButton } from "@/components/ui/LinkButton";
import { QuranScene } from "@/components/brand/QuranScene";
import { SURAHS, getAyahHref } from "./catalog";
import type { ReadingProgress } from "./queries";
import { ReadingRefresh } from "./ReadingRefresh";

/** Kartu utama halaman Ibadah: kembali ke ayat terakhir, atau mulai dari Al-Fatihah. */
export function ContinueReadingCard({ last }: { last?: ReadingProgress }) {
  const surah = SURAHS[(last?.surah ?? 1) - 1];
  return (
    <section
      aria-label={last ? "Lanjutkan membaca" : "Mulai membaca"}
      className="relative isolate flex h-full min-h-52 flex-col items-start justify-center overflow-hidden rounded-hero bg-linear-to-br from-hero-from to-hero-to p-5 text-on-hero shadow-card xl:p-7"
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
      <LinkButton
        href={getAyahHref(surah.number, last?.ayah ?? 1)}
        variant="gold"
        size="compact"
        className="mt-4 whitespace-nowrap"
      >
        Baca
      </LinkButton>
    </section>
  );
}
