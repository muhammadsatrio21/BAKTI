import { Bookmark, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { LinkRow } from "@/components/ui/LinkRow";
import { requireQuran } from "@/features/quran/access";
import { JUZ_STARTS, SURAHS, getAyahHref } from "@/features/quran/catalog";
import { ContinueReadingCard } from "@/features/quran/ContinueReadingCard";
import { QuranCredits } from "@/features/quran/QuranCredits";
import { QuranSearchForm } from "@/features/quran/QuranSearchForm";
import { getReadingHistory } from "@/features/quran/queries";

export const metadata: Metadata = { title: "Al-Qur’an" };

const TABS = [
  { href: "/worship/quran", label: "Surah" },
  { href: "/worship/quran?tab=juz", label: "Juz" },
];

export default async function QuranPage({ searchParams }: PageProps<"/worship/quran">) {
  await requireQuran();
  const [{ tab }, history] = await Promise.all([searchParams, getReadingHistory()]);
  const isJuz = tab === "juz";
  const lastAyahs = new Map(history.map(({ surah, ayah }) => [surah, ayah]));

  return (
    <>
      <PageHeader title="Al-Qur’an" subtitle="114 surah, 30 juz." back={{ href: "/worship", label: "Ibadah" }} />
      <div className="page-split lg:items-start">
        <div className="space-y-5 lg:col-start-2 lg:row-start-1">
          <ContinueReadingCard last={history[0]} />
          <LinkRow
            href="/worship/quran/penanda"
            Icon={Bookmark}
            label="Penanda & riwayat"
            description="Ayat yang kamu tandai dan surah yang pernah dibaca"
          />
        </div>

        <div className="lg:col-start-1 lg:row-start-1">
          <QuranSearchForm />
          <nav aria-label="Urutan daftar" className="my-5 grid max-w-sm grid-cols-2 gap-1 rounded-button bg-surface-2 p-1">
            {TABS.map(({ href, label }, index) => {
              const isActive = isJuz === (index === 1);
              return (
                <Link
                  key={label}
                  href={href}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
                  className={`grid min-h-11 place-items-center rounded-button font-semibold transition-colors ${
                    isActive ? "bg-surface text-link shadow-card" : "text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <ul className="divide-y divide-line rounded-card border border-line bg-surface px-4 shadow-card">
            {isJuz
              ? JUZ_STARTS.map(([surah, ayah], index) => (
                  <ListItem
                    key={index}
                    number={index + 1}
                    href={getAyahHref(surah, ayah)}
                    title={`Juz ${index + 1}`}
                    detail={`Mulai ${SURAHS[surah - 1].name} ayat ${ayah}`}
                  />
                ))
              : SURAHS.map(({ number, name, arabicName, ayahCount }) => {
                  const last = lastAyahs.get(number);
                  return (
                    <ListItem
                      key={number}
                      number={number}
                      href={`/worship/quran/${number}`}
                      title={name}
                      detail={last ? `${ayahCount} ayat, terakhir di ayat ${last}` : `${ayahCount} ayat`}
                      arabicName={arabicName}
                    />
                  );
                })}
          </ul>
          <div className="mt-6">
            <QuranCredits />
          </div>
        </div>
      </div>
    </>
  );
}

type ListItemProps = { number: number; href: string; title: string; detail: string; arabicName?: string };

function ListItem({ number, href, title, detail, arabicName }: ListItemProps) {
  return (
    <li>
      {/* Tanpa prefetch: daftar sepanjang ini tidak perlu mengunduh semua surah di latar belakang. */}
      <Link href={href} prefetch={false} className="group flex min-h-18 items-center gap-4 rounded-md py-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full border border-gold text-sm font-bold tabular-nums"
        >
          {number}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-heading font-semibold group-hover:text-link">{title}</span>
          <span className="block text-[0.9375rem] text-muted">{detail}</span>
        </span>
        {arabicName ? (
          <span lang="ar" dir="rtl" className="shrink-0 font-arabic text-[1.375rem] leading-[1.9] text-link">
            {arabicName}
          </span>
        ) : (
          <ChevronRight aria-hidden size={20} className="shrink-0 text-muted" />
        )}
      </Link>
    </li>
  );
}
