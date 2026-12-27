import { CalendarDays, ChevronRight, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MosqueScene } from "@/components/brand/MosqueScene";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterLink } from "@/components/ui/FilterLink";
import { LinkButton } from "@/components/ui/LinkButton";
import { LinkTabs } from "@/components/ui/LinkTabs";
import { SearchForm } from "@/components/ui/SearchForm";
import { normalizeSearch, SEARCH_MAX } from "@/features/journal/config";
import { getEnrollments } from "@/features/orders/data";
import { OrderHistory, type HistoryParams } from "@/features/orders/OrderHistory";
import { StatusBadge } from "@/features/orders/StatusBadge";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import {
  CLASS_CATEGORIES,
  formatRupiah,
  formatSchedule,
  PROGRAM_PATHS,
  searchPrograms,
  type Program,
} from "@/features/programs/config";
import { getPrograms } from "@/features/programs/data";
import { ProgramCard } from "@/features/programs/ProgramCard";

export const metadata: Metadata = { title: "Kelas" };

const PATH = PROGRAM_PATHS.class;

export default async function ClassesPage({ searchParams }: PageProps<"/family/classes">) {
  await requireAccount();
  const params = await searchParams;
  const isMine = params.tab === "saya";

  return (
    <>
      <PageHeader
        title="Kelas"
        subtitle="Belajar bersama untuk keluarga yang lebih hangat."
        back={{ href: "/family", label: "Keluarga" }}
        art={<MosqueScene />}
      />
      <div className="space-y-5">
        <LinkTabs
          label="Kelas"
          current={isMine ? `${PATH}?tab=saya` : PATH}
          tabs={[
            { href: PATH, label: "Semua kelas" },
            { href: `${PATH}?tab=saya`, label: "Kelas saya" },
          ]}
          className="md:max-w-md"
        />
        {isMine ? <OrderHistory kind="class" params={params} /> : <ClassList params={params} />}
      </div>
    </>
  );
}

async function ClassList({ params }: { params: HistoryParams }) {
  const [programs, enrollments] = await Promise.all([getPrograms("class"), getEnrollments()]);
  const search = normalizeSearch(params.cari);
  const category =
    typeof params.kategori === "string" && isOption(CLASS_CATEGORIES, params.kategori) ? params.kategori : undefined;
  const found = searchPrograms(programs, search).filter((program) => !category || program.category === category);
  // Hanya kategori yang benar-benar punya kelas.
  const categories = [...new Set(programs.map((program) => program.category))].filter((id) => id !== null);

  function getHref(id?: string) {
    const query = new URLSearchParams({ ...(id && { kategori: id }), ...(search && { cari: search }) });
    return query.size > 0 ? `${PATH}?${query}` : PATH;
  }

  if (programs.length === 0) {
    return <EmptyState scene="journal" title="Belum ada kelas yang dibuka" description="Kelas baru akan tampil di sini." />;
  }
  return (
    <>
      <SearchForm
        action={PATH}
        label="Cari kelas"
        placeholder="Cari kelas, materi, atau narasumber"
        defaultValue={search}
        maxLength={SEARCH_MAX}
        keep={{ kategori: category }}
      />
      <ul aria-label="Kategori kelas" className="flex flex-wrap gap-2">
        <li>
          <FilterLink href={getHref()} isActive={!category}>
            Semua
          </FilterLink>
        </li>
        {categories.map((id) => (
          <li key={id}>
            <FilterLink href={getHref(id)} isActive={id === category}>
              {CLASS_CATEGORIES[id].label}
            </FilterLink>
          </li>
        ))}
      </ul>

      {found.length === 0 ? (
        <EmptyState scene="search" title="Belum ada kelas yang cocok" action={{ href: PATH, label: "Tampilkan semua" }} />
      ) : (
        <ul className="stagger space-y-5">
          {found.map((program, index) => (
            <li key={program.id}>
              <ClassCard program={program} enrollment={enrollments.get(program.id)} isFirst={index === 0} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

type ClassCardProps = {
  program: Program;
  enrollment?: { id: string; status: Parameters<typeof StatusBadge>[0]["status"] };
  isFirst: boolean;
};

async function ClassCard({ program, enrollment, isFirst }: ClassCardProps) {
  const { preferences } = await requireAccount();
  const href = `${PATH}/${program.id}`;
  const prices = program.options.map(({ price }) => price);

  return (
    <ProgramCard posters={program.posters} isPriority={isFirst}>
      <div className="flex flex-wrap items-center gap-2">
        {program.category && (
          <span className="inline-flex min-h-8 items-center rounded-button bg-primary-soft px-3 text-sm font-semibold">
            {CLASS_CATEGORIES[program.category].label}
          </span>
        )}
        {enrollment && <StatusBadge status={enrollment.status} />}
      </div>
      <h2 className="mt-3 font-heading text-2xl leading-tight font-semibold tracking-[-0.01em] text-balance xl:text-[1.75rem]">
        <Link href={href} className="rounded-md hover:underline">
          {program.title}
        </Link>
      </h2>
      <p className="mt-1.5 text-muted">{program.summary}</p>
      <p className="mt-3">{program.description}</p>
      <ol aria-label="Sesi kelas" className="my-5 flex flex-1 flex-col divide-y divide-line border-y border-line">
        {program.sessions.map((session) => (
          <li key={session.position} className="flex flex-1 flex-col justify-center py-3.5">
            <p className="font-heading text-[1.0625rem] font-semibold">Sesi {session.position}</p>
            <ul className="mt-1.5 space-y-1.5 text-[0.9375rem]">
              <li className="flex items-start gap-2.5">
                <UserRound aria-hidden size={19} strokeWidth={1.7} className="mt-0.5 shrink-0 text-link" />
                <span>
                  <strong>{session.speaker}</strong>
                  <span className="block text-muted">{session.speaker_role}</span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <CalendarDays aria-hidden size={19} strokeWidth={1.7} className="shrink-0 text-link" />
                {formatSchedule(session.starts_at, preferences.timezone)}, lewat Zoom
              </li>
            </ul>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {prices.length > 0 && (
          <p>
            <span className="font-heading text-2xl font-bold tabular-nums">{formatRupiah(Math.min(...prices))}</span>
            <span className="text-muted"> / paket</span>
          </p>
        )}
        <LinkButton href={enrollment ? `/family/payments/${enrollment.id}` : href} size="compact" className="max-sm:w-full">
          {enrollment ? "Lihat pendaftaran" : "Lihat detail"}
          <ChevronRight aria-hidden size={19} />
        </LinkButton>
      </div>
    </ProgramCard>
  );
}
