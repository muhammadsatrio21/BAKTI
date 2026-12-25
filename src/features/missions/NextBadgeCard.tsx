import Link from "next/link";
import { Medal } from "@/components/brand/Medal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getNextBadge } from "./badges";
import { getProgress } from "./data";

/** Badge yang paling dekat untuk diraih. Setelah semuanya diraih, kartunya mengajak melihat koleksi. */
export async function NextBadgeCard() {
  const badge = getNextBadge(await getProgress());
  return (
    <Link
      href="/missions/journey#badge"
      className="card-link flex h-full items-center gap-4 rounded-hero border border-line bg-primary-soft p-5 shadow-card sm:gap-6 xl:p-6"
    >
      <Medal isEarned={!badge} className="w-22 shrink-0 sm:w-28" />
      <span className="min-w-0 flex-1">
        <span className="block text-[0.9375rem] text-muted">{badge ? "Badge berikutnya" : "Badge"}</span>
        <span className="block font-heading text-xl leading-snug font-semibold">
          {badge ? badge.name : "Semua badge sudah diraih"}
        </span>
        {badge ? (
          <>
            <span className="mt-1 block text-[0.9375rem] text-muted">{badge.description}</span>
            <span className="mt-3 block text-[0.9375rem]">
              {badge.current} dari {badge.target}
            </span>
            <ProgressBar
              percent={Math.round((badge.current / badge.target) * 100)}
              label={`Kemajuan badge ${badge.name}`}
              className="mt-1.5"
            />
          </>
        ) : (
          <span className="mt-1 block text-[0.9375rem] text-muted">Lihat koleksimu</span>
        )}
      </span>
    </Link>
  );
}
