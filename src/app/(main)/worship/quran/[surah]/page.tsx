import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { requireQuran } from "@/features/quran/access";
import { getSurah, parseSurah } from "@/features/quran/catalog";
import { QuranCredits } from "@/features/quran/QuranCredits";
import { QuranReader } from "@/features/quran/QuranReader";
import { getBookmarks, getLastAyah, getQuranSettings } from "@/features/quran/queries";
import { SurahSidebar } from "@/features/quran/SurahSidebar";
import { getSurahText } from "@/features/quran/text";

export async function generateMetadata({ params }: PageProps<"/worship/quran/[surah]">): Promise<Metadata> {
  return { title: parseSurah((await params).surah)?.name };
}

export default async function SurahPage({ params }: PageProps<"/worship/quran/[surah]">) {
  await requireQuran();
  const surah = parseSurah((await params).surah);
  if (!surah) notFound();

  const [text, bookmarks, settings, lastAyah] = await Promise.all([
    getSurahText(surah.number),
    getBookmarks(surah.number),
    getQuranSettings(),
    getLastAyah(surah.number),
  ]);
  const previous = getSurah(surah.number - 1);
  const next = getSurah(surah.number + 1);
  const linkClass =
    "inline-flex min-h-12 items-center gap-2 rounded-button border border-input-line px-4 font-semibold text-link hover:bg-surface-2";

  return (
    <div className="reading-layout grid gap-10 xl:grid-cols-[260px_minmax(0,1fr)] xl:items-start">
      <SurahSidebar current={surah.number} />
      <article className="mx-auto w-full max-w-3xl min-w-0">
        <div className="reading-hide">
          <PageHeader
            title={surah.name}
            subtitle={`Surah ke-${surah.number}, ${surah.ayahCount} ayat`}
            back={{ href: "/worship/quran", label: "Al-Qur’an" }}
          />
        </div>
        <QuranReader
          key={surah.number}
          surah={surah}
          basmalah={text.basmalah}
          ayahs={text.ayahs}
          bookmarked={bookmarks.map(({ ayah }) => ayah)}
          settings={settings}
          lastAyah={lastAyah}
        />
        <nav aria-label="Surah lain" className="flex flex-wrap justify-between gap-3 border-t border-line py-6">
          {previous && (
            <Link href={`/worship/quran/${previous.number}`} className={linkClass}>
              <ArrowLeft aria-hidden size={19} />
              {previous.name}
            </Link>
          )}
          {next && (
            <Link href={`/worship/quran/${next.number}`} className={`ml-auto ${linkClass}`}>
              {next.name}
              <ArrowRight aria-hidden size={19} />
            </Link>
          )}
        </nav>
        <QuranCredits />
      </article>
    </div>
  );
}
