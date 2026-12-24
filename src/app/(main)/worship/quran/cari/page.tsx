import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionTitle } from "@/components/ui/Card";
import { requireQuran } from "@/features/quran/access";
import { AyahLink } from "@/features/quran/AyahLink";
import { SURAHS, getAyahHref } from "@/features/quran/catalog";
import { QuranCredits } from "@/features/quran/QuranCredits";
import { QuranSearchForm } from "@/features/quran/QuranSearchForm";
import { findSurahs, parseReference } from "@/features/quran/search";
import { searchAyahs } from "@/features/quran/text";

export const metadata: Metadata = { title: "Cari di Al-Qur’an" };

export default async function QuranSearchPage({ searchParams }: PageProps<"/worship/quran/cari">) {
  await requireQuran();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 80) : "";
  const reference = parseReference(query);
  const surahs = findSurahs(query);
  const { total, results } = await searchAyahs(query);
  const isEmpty = !reference && surahs.length === 0 && total === 0;

  const surahLinks = [
    ...(reference
      ? [
          {
            href: getAyahHref(reference.surah, reference.ayah),
            label: `${SURAHS[reference.surah - 1].name}, ayat ${reference.ayah}`,
          },
        ]
      : []),
    ...surahs.map(({ number, name }) => ({ href: `/worship/quran/${number}`, label: name })),
  ];

  return (
    <>
      <PageHeader isNarrow title="Cari di Al-Qur’an" back={{ href: "/worship/quran", label: "Al-Qur’an" }} />
      <div className="mx-auto max-w-reading space-y-7">
        <QuranSearchForm query={query} />

        {surahLinks.length > 0 && (
          <section aria-labelledby="hasil-surah">
            <SectionTitle id="hasil-surah">Surah</SectionTitle>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {surahLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center rounded-button border border-input-line bg-surface px-4 font-semibold text-link hover:bg-surface-2"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {total > 0 && (
          <section aria-labelledby="hasil-ayat">
            <SectionTitle id="hasil-ayat">{total} ayat</SectionTitle>
            {total > results.length && (
              <p className="mt-1 text-muted">
                {results.length} yang pertama ditampilkan. Tambahkan kata untuk mempersempit pencarian.
              </p>
            )}
            <ul className="mt-2 divide-y divide-line">
              {results.map(({ surah, ayah, translation }) => (
                <li key={`${surah}:${ayah}`}>
                  <AyahLink surah={surah} ayah={ayah} translation={translation} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {query && isEmpty && (
          <p role="status" className="text-muted">
            Belum ada hasil untuk “{query}”. Coba kata lain dari terjemahannya, nama surah, atau nomor seperti 2:255.
          </p>
        )}
        <QuranCredits />
      </div>
    </>
  );
}
