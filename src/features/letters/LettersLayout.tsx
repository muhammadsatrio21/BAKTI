import { ChevronRight, Mail, Plus, Search } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { OpenEnvelopeScene } from "@/components/brand/EnvelopeScene";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/LinkButton";
import { LinkTabs } from "@/components/ui/LinkTabs";
import { TextInput } from "@/components/ui/TextInput";
import { requireAccount } from "@/features/profile/account";
import { formatDay, getToday } from "@/lib/dates";
import { getLetterTitle, LETTER_STATUSES, type LetterStatus } from "./config";
import { getLetters } from "./data";

type LettersLayoutProps = {
  status: LetterStatus;
  search?: string;
  selectedId?: string;
  /** Di HP hanya satu bagian yang tampil: daftar surat, atau isinya. */
  mobile: "list" | "pane";
  children: ReactNode;
};

/** Kerangka halaman Surat: daftar di kiri dan kotak tulis di kanan pada layar lebar. */
export async function LettersLayout({ status, search = "", selectedId, mobile, children }: LettersLayoutProps) {
  const { preferences } = await requireAccount();
  const letters = await getLetters(status, search);
  const hasSearch = Boolean(search) || letters.length > 5;

  return (
    <>
      <PageHeader
        title="Surat untuk Ayah & Ibu"
        subtitle="Ungkapkan rasa syukur, cinta, dan doa."
        back={
          mobile === "pane"
            ? { href: `/family/letters?tab=${LETTER_STATUSES[status].tab}`, label: "Semua surat" }
            : { href: "/family", label: "Keluarga" }
        }
        art={<OpenEnvelopeScene />}
      />
      <div
        className={`mb-5 flex-wrap items-center justify-between gap-3 ${mobile === "pane" ? "hidden lg:flex" : "flex"}`}
      >
        <LinkTabs
          label="Kelompok surat"
          tabs={Object.values(LETTER_STATUSES).map(({ label, tab }) => ({ href: `/family/letters?tab=${tab}`, label }))}
          current={`/family/letters?tab=${LETTER_STATUSES[status].tab}`}
        />
        <LinkButton href="/family/letters/new" className="max-sm:w-full">
          <Plus aria-hidden size={21} />
          Tulis surat
        </LinkButton>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
        <Card aria-label="Daftar surat" className={`p-3! ${mobile === "pane" ? "hidden lg:block" : ""}`}>
          {hasSearch && (
            <form action="/family/letters" role="search" className="mb-3 px-1 pt-1">
              <input type="hidden" name="tab" value={LETTER_STATUSES[status].tab} />
              <TextInput
                key={search}
                name="cari"
                label="Cari surat"
                type="search"
                icon={Search}
                defaultValue={search}
              />
            </form>
          )}
          {letters.length === 0 ? (
            search ? (
              <EmptyState scene="search" title="Belum ada surat yang cocok" className="border-0 shadow-none" />
            ) : (
              <EmptyState
                scene="letter"
                title={status === "draft" ? "Belum ada draf" : "Belum ada surat"}
                description={
                  status === "draft"
                    ? "Surat yang sedang kamu tulis akan muncul di sini."
                    : "Surat yang selesai akan tersimpan di sini."
                }
                className="border-0 shadow-none"
              />
            )
          ) : (
            <ul className="space-y-1">
              {letters.map((letter) => (
                <li key={letter.id}>
                  <Link
                    href={`/family/letters/${letter.id}`}
                    aria-current={letter.id === selectedId ? "page" : undefined}
                    className="group flex min-h-18 items-center gap-3.5 rounded-input px-3 py-2.5 transition-colors hover:bg-surface-2 aria-[current]:bg-primary-soft"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-input bg-primary-soft group-aria-[current]:bg-surface">
                      <Mail aria-hidden size={21} strokeWidth={1.6} className="text-link" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 leading-snug font-semibold break-words">
                        {getLetterTitle(letter)}
                      </span>
                      <span className="text-sm text-muted">
                        {formatDay(getToday(preferences.timezone, new Date(letter.updated_at)))}
                      </span>
                    </span>
                    <ChevronRight aria-hidden size={20} className="shrink-0 text-link" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className={mobile === "list" ? "hidden lg:block" : "min-w-0"}>{children}</div>
      </div>
    </>
  );
}
