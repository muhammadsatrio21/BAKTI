import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { requireQuran } from "@/features/quran/access";
import { clearReadingHistory } from "@/features/quran/actions";
import { AyahLink } from "@/features/quran/AyahLink";
import { SURAHS, getAyahHref } from "@/features/quran/catalog";
import { QuranCredits } from "@/features/quran/QuranCredits";
import { getBookmarks, getReadingHistory } from "@/features/quran/queries";
import { ReadingRefresh } from "@/features/quran/ReadingRefresh";
import { getSurahText } from "@/features/quran/text";

export const metadata: Metadata = { title: "Penanda & riwayat" };

export default async function BookmarksPage() {
  await requireQuran();
  const [bookmarks, history] = await Promise.all([getBookmarks(), getReadingHistory()]);
  const surahs = [...new Set(bookmarks.map(({ surah }) => surah))];
  const texts = new Map(await Promise.all(surahs.map(async (surah) => [surah, await getSurahText(surah)] as const)));

  return (
    <>
      <ReadingRefresh />
      <PageHeader
        title="Penanda & riwayat"
        subtitle="Hanya kamu yang bisa melihatnya."
        back={{ href: "/worship/quran", label: "Al-Qur’an" }}
      />
      <div className="grid gap-9 lg:grid-cols-2 lg:items-start">
        <section aria-labelledby="penanda">
          <SectionTitle id="penanda">Penanda</SectionTitle>
          {bookmarks.length === 0 ? (
            <EmptyState
              scene="bookmark"
              title="Belum ada penanda"
              description="Buka satu surah, lalu tekan ikon penanda di samping ayat yang ingin kamu simpan."
              action={{ href: "/worship/quran", label: "Pilih surah" }}
              className="mt-4"
            />
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {bookmarks.map(({ surah, ayah }) => (
                <li key={`${surah}:${ayah}`}>
                  <AyahLink surah={surah} ayah={ayah} translation={texts.get(surah)?.ayahs[ayah - 1].translation ?? ""} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="riwayat">
          <SectionTitle id="riwayat">Riwayat bacaan</SectionTitle>
          {history.length === 0 ? (
            <p className="mt-2 text-muted">Belum ada riwayat. Surah yang kamu baca akan muncul di sini.</p>
          ) : (
            <>
              <ul className="mt-2 divide-y divide-line">
                {history.map(({ surah, ayah }) => {
                  const { name, ayahCount } = SURAHS[surah - 1];
                  return (
                    <li key={surah}>
                      <Link href={getAyahHref(surah, ayah)} prefetch={false} className="group block rounded-md py-4">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span className="font-heading font-semibold text-link underline-offset-4 group-hover:underline">
                            {name}
                          </span>
                          <span className="text-[0.9375rem] text-muted">
                            Ayat {ayah} dari {ayahCount}
                          </span>
                        </span>
                        <span className="mt-2.5 block">
                          <ProgressBar percent={Math.round((ayah / ayahCount) * 100)} label={`Posisi bacaan ${name}`} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <ConfirmAction
                label="Hapus riwayat bacaan"
                question="Hapus semua posisi bacaan? Penandamu tetap tersimpan."
                confirmLabel="Hapus riwayat"
                action={clearReadingHistory}
              />
            </>
          )}
        </section>
      </div>
      <div className="mt-9 max-w-reading">
        <QuranCredits />
      </div>
    </>
  );
}
