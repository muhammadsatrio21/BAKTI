import { ChevronRight, FileText, HeartHandshake } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MosqueScene } from "@/components/brand/MosqueScene";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/LinkButton";
import { LinkRow } from "@/components/ui/LinkRow";
import { LinkTabs } from "@/components/ui/LinkTabs";
import { SearchForm } from "@/components/ui/SearchForm";
import { normalizeSearch, SEARCH_MAX } from "@/features/journal/config";
import { OrderHistory } from "@/features/orders/OrderHistory";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp } from "@/features/profile/options";
import { PROGRAM_PATHS, searchPrograms, type Program } from "@/features/programs/config";
import { getPrograms } from "@/features/programs/data";
import { OptionList } from "@/features/programs/OptionList";
import { ProgramCard } from "@/features/programs/ProgramCard";

export const metadata: Metadata = { title: "Sedekah" };

const PATH = PROGRAM_PATHS.charity;

export default async function CharityPage({ searchParams }: PageProps<"/family/charity">) {
  await requireAccount();
  const params = await searchParams;
  const isMine = params.tab === "saya";

  return (
    <>
      <PageHeader
        title="Sedekah"
        subtitle="Berbagi kebaikan untuk para penghafal Al-Qur’an."
        back={{ href: "/family", label: "Keluarga" }}
        art={<MosqueScene />}
      />
      <div className="space-y-5">
        <LinkTabs
          label="Sedekah"
          current={isMine ? `${PATH}?tab=saya` : PATH}
          tabs={[
            { href: PATH, label: "Semua program" },
            { href: `${PATH}?tab=saya`, label: "Sedekah saya" },
          ]}
          className="md:max-w-md"
        />
        {isMine ? <OrderHistory kind="charity" params={params} /> : <ProgramList search={normalizeSearch(params.cari)} />}
      </div>
    </>
  );
}

async function ProgramList({ search }: { search: string }) {
  const [programs, { profile }] = await Promise.all([getPrograms("charity"), requireAccount()]);
  if (programs.length === 0) {
    return <EmptyState scene="sprout" title="Belum ada program yang dibuka" description="Program baru akan tampil di sini." />;
  }
  const found = searchPrograms(programs, search);
  return (
    <>
      <SearchForm
        action={PATH}
        label="Cari program sedekah"
        placeholder="Cari program sedekah"
        defaultValue={search}
        maxLength={SEARCH_MAX}
      />
      {found.length === 0 ? (
        <EmptyState scene="search" title="Belum ada program yang cocok" action={{ href: PATH, label: "Tampilkan semua" }} />
      ) : (
        found.map((program, index) => (
          <ProgramBlock
            key={program.id}
            program={program}
            canGive={isGrownUp(profile.age_group)}
            isFirst={index === 0}
          />
        ))
      )}
    </>
  );
}

function ProgramBlock({ program, canGive, isFirst }: { program: Program; canGive: boolean; isFirst: boolean }) {
  const href = `${PATH}/${program.id}`;
  return (
    <article aria-label={program.title} className="space-y-5">
      <ProgramCard posters={program.posters} isPriority={isFirst}>
        <h2 className="font-heading text-2xl leading-tight font-semibold tracking-[-0.01em] text-balance xl:text-[1.75rem]">
          <Link href={href} className="rounded-md hover:underline">
            {program.title}
          </Link>
        </h2>
        <p className="mt-1.5 text-muted">{program.summary}</p>
        <p className="mt-1 text-[0.9375rem] text-muted">
          Disalurkan oleh <strong className="text-ink">{program.organizer.name}</strong>
        </p>
        <h3 className="mt-5 mb-3 font-heading text-lg font-semibold">Pilihan sedekah</h3>
        <OptionList program={program} />
        <div className="mt-auto pt-4">
          <LinkButton href={href} variant="secondary" size="compact" className="w-full">
            Lihat detail program
            <ChevronRight aria-hidden size={19} />
          </LinkButton>
        </div>
      </ProgramCard>

      {canGive && program.options.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft">
            <HeartHandshake aria-hidden size={28} strokeWidth={1.5} className="text-link" />
          </span>
          <div className="min-w-0 flex-1 basis-48">
            <h2 className="font-heading text-lg leading-snug font-semibold">Sedekah atas nama Ayah & Ibu</h2>
            <p className="text-muted">Niatnya bisa diganti, atau tanpa mencantumkan nama.</p>
          </div>
          <LinkButton
            href={`${href}/${program.options[0].id}?niat=parents`}
            variant="secondary"
            size="compact"
            className="max-sm:w-full"
          >
            Pilih niat
            <ChevronRight aria-hidden size={19} />
          </LinkButton>
        </div>
      )}
      <LinkRow
        href={`${href}#laporan`}
        Icon={FileText}
        label="Laporan penyaluran"
        description="Yang sudah sampai kepada para santri"
      />
    </article>
  );
}
