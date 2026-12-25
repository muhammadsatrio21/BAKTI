import { CalendarDays, ChevronRight, UsersRound, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MosqueScene } from "@/components/brand/MosqueScene";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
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
import { PosterViewer } from "@/features/programs/PosterViewer";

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
  const posters = found.flatMap((program) => program.posters);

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
        <div className="page-split lg:items-start">
          <ul className="stagger space-y-5">
            {found.map((program, index) => (
              <li key={program.id}>
                <ClassCard program={program} enrollment={enrollments.get(program.id)} isFirst={index === 0} />
              </li>
            ))}
          </ul>
          <section aria-labelledby="poster">
            <SectionTitle id="poster" className="mb-4">
              Poster terbaru
            </SectionTitle>
            <PosterViewer posters={posters} layout="gallery" />
          </section>
        </div>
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
  const nextSession = program.sessions.find((session) => session.starts_at) ?? null;
  const prices = program.options.map(({ price }) => price);

  return (
    <Card className="space-y-4">
      <PosterViewer posters={program.posters.slice(0, 1)} layout="cover" isPriority={isFirst} />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          {program.category && (
            <span className="inline-flex min-h-8 items-center rounded-button bg-primary-soft px-3 text-sm font-semibold">
              {CLASS_CATEGORIES[program.category].label}
            </span>
          )}
          {enrollment && <StatusBadge status={enrollment.status} />}
        </div>
        <h2 className="mt-2.5 font-heading text-xl leading-snug font-semibold">
          <Link href={href} className="rounded-md hover:underline">
            {program.title}
          </Link>
        </h2>
        <p className="mt-1 text-muted">{program.summary}</p>
      </div>
      <ul className="space-y-2 text-[0.9375rem]">
        <li className="flex items-center gap-2.5">
          <Video aria-hidden size={19} strokeWidth={1.7} className="shrink-0 text-link" />
          {program.sessions.length} sesi lewat Zoom
        </li>
        <li className="flex items-center gap-2.5">
          <CalendarDays aria-hidden size={19} strokeWidth={1.7} className="shrink-0 text-link" />
          {formatSchedule(nextSession?.starts_at ?? null, preferences.timezone)}
        </li>
        <li className="flex items-start gap-2.5">
          <UsersRound aria-hidden size={19} strokeWidth={1.7} className="mt-0.5 shrink-0 text-link" />
          {program.sessions.map(({ speaker }) => speaker).join(" dan ")}
        </li>
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        {prices.length > 0 && (
          <p>
            <span className="font-heading text-lg font-bold">{formatRupiah(Math.min(...prices))}</span>
            <span className="text-muted"> / paket</span>
          </p>
        )}
        <LinkButton href={enrollment ? `/family/payments/${enrollment.id}` : href} size="compact" className="max-sm:w-full">
          {enrollment ? "Lihat pendaftaran" : "Lihat detail"}
          <ChevronRight aria-hidden size={19} />
        </LinkButton>
      </div>
    </Card>
  );
}
