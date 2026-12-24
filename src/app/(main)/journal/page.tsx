import { Download, Lock, PenLine, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { MonthPicker } from "@/components/ui/Calendar";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/LinkButton";
import { TextInput } from "@/components/ui/TextInput";
import { SavedToast } from "@/components/ui/Toast";
import { normalizeSearch, SEARCH_MAX } from "@/features/journal/config";
import { getJournalDays, getJournals } from "@/features/journal/data";
import { JournalCard } from "@/features/journal/JournalCard";
import { requireAccount } from "@/features/profile/account";
import { formatDay, getMonth, getToday, isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Jurnal" };

const STEP = 20;
const MAX_SHOWN = 500;

export default async function JournalPage({ searchParams }: PageProps<"/journal">) {
  const { preferences } = await requireAccount();
  const { cari, tanggal, bulan, jumlah } = await searchParams;
  const today = getToday(preferences.timezone);
  const search = normalizeSearch(cari);
  const day = !search && isDay(tanggal) && tanggal <= today ? tanggal : undefined;
  const month = isDay(bulan) && bulan <= today ? bulan : (day ?? today);
  const shown = Math.min(MAX_SHOWN, Math.max(STEP, Math.trunc(Number(jumlah)) || STEP));

  const days = getMonth(month);
  const [found, marked] = await Promise.all([
    // Satu lebih banyak, untuk tahu apakah masih ada yang lain.
    getJournals({ search, day }, shown + 1),
    getJournalDays(days[0], days[days.length - 1]),
  ]);
  const journals = found.slice(0, shown);
  const isFiltered = Boolean(search || day);
  const more = new URLSearchParams({
    jumlah: String(shown + STEP),
    ...(search && { cari: search }),
    ...(day && { tanggal: day }),
  });

  return (
    <>
      <PageHeader title="Jurnal" subtitle="Tempat menulis yang hanya untukmu." />
      <div className="page-split lg:items-start">
        <div className="space-y-5">
          <SavedToast message="Jurnalmu tersimpan" />
          {(isFiltered || journals.length > 0) && (
            <LinkButton href="/journal/new" className="w-full">
              <PenLine aria-hidden size={21} strokeWidth={1.8} />
              Tulis jurnal
            </LinkButton>
          )}
          {(isFiltered || journals.length > 0) && (
            <form action="/journal" role="search" className="flex items-end gap-2.5">
              <div className="min-w-0 flex-1">
                <TextInput
                  key={search}
                  name="cari"
                  label="Cari di jurnal"
                  type="search"
                  icon={Search}
                  defaultValue={search}
                  maxLength={SEARCH_MAX}
                />
              </div>
              <button
                type="submit"
                className="h-13.5 shrink-0 rounded-button border border-input-line px-4 font-semibold text-link transition-colors hover:bg-surface-2"
              >
                Cari
              </button>
            </form>
          )}
          {isFiltered && (
            <p className="flex flex-wrap items-center gap-x-3">
              <span className="min-w-0 break-words">
                {search ? `Hasil untuk “${search}”` : `Jurnal ${formatDay(day!)}`}
              </span>
              <Link
                href="/journal"
                className="inline-flex min-h-11 items-center rounded-md font-semibold text-link underline underline-offset-2"
              >
                Tampilkan semua
              </Link>
            </p>
          )}
          {journals.length === 0 ? (
            isFiltered ? (
              <EmptyState scene="search" title="Belum ada jurnal yang cocok" description="Coba kata atau tanggal lain." />
            ) : (
              <EmptyState
                scene="journal"
                title="Belum ada jurnal"
                description="Satu kalimat pun sudah cukup untuk memulai."
                action={{ href: "/journal/new", label: "Tulis jurnal" }}
              />
            )
          ) : (
            <ul className="space-y-3">
              {journals.map((journal) => (
                <JournalCard key={journal.id} journal={journal} />
              ))}
            </ul>
          )}
          {found.length > shown && shown < MAX_SHOWN && (
            <Link
              href={`/journal?${more}`}
              scroll={false}
              className="mx-auto flex min-h-11 w-fit items-center rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline"
            >
              Tampilkan lebih banyak
            </Link>
          )}
        </div>

        <div className="space-y-5">
          <MonthPicker
            selected={day}
            today={today}
            max={today}
            month={month}
            describe={(date) => (marked.includes(date) ? "ada jurnal" : "tidak ada jurnal")}
            isMarked={(date) => marked.includes(date)}
            hrefFor={(date) => `/journal?tanggal=${date}`}
            hrefForMonth={(date) => `/journal?bulan=${date}${day ? `&tanggal=${day}` : ""}`}
          />
          <p className="flex items-start gap-3 text-[0.9375rem] text-muted">
            <Lock aria-hidden size={19} className="mt-0.5 shrink-0 text-link" />
            Wali, guru, dan pengguna lain tidak bisa membuka jurnalmu.
          </p>
          <a
            href="/api/journal/export"
            download
            className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-link underline-offset-4 hover:underline"
          >
            <Download aria-hidden size={19} />
            Unduh semua jurnal
          </a>
        </div>
      </div>
    </>
  );
}
