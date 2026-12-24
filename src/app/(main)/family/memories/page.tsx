import { Download, Heart, Images, LayoutGrid, Lock, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/LinkButton";
import { LinkTabs } from "@/components/ui/LinkTabs";
import { normalizeSearch, SEARCH_MAX } from "@/features/journal/config";
import {
  formatMegabytes,
  groupByYear,
  MEMORY_CATEGORIES,
  MEMORY_KINDS,
  type MemoryKind,
} from "@/features/memories/config";
import { getMemories, getMemoryUsage } from "@/features/memories/data";
import { KIND_ICONS, MemoryCard } from "@/features/memories/MemoryCard";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";

export const metadata: Metadata = { title: "Ruang Kenangan" };

const PATH = "/family/memories";
const STEP = 24;
const MAX_SHOWN = 960;

type Filters = { jenis?: string; kategori?: string; favorit?: string; cari?: string; jumlah?: string };

function getHref(filters: Filters) {
  const query = new URLSearchParams(Object.entries(filters).filter((entry): entry is [string, string] => !!entry[1]));
  return query.size > 0 ? `${PATH}?${query}` : PATH;
}

const FILTER =
  "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-button border border-line bg-surface px-3.5 text-[0.9375rem] font-semibold transition-colors hover:border-input-line aria-[current]:border-action aria-[current]:bg-primary-soft";

export default async function MemoriesPage({ searchParams }: PageProps<"/family/memories">) {
  await requireAccount();
  const { jenis, kategori, favorit, cari, jumlah } = await searchParams;
  const kind = typeof jenis === "string" && isOption(MEMORY_KINDS, jenis) ? jenis : undefined;
  const category = typeof kategori === "string" && isOption(MEMORY_CATEGORIES, kategori) ? kategori : undefined;
  const isFavorite = favorit === "1";
  const search = normalizeSearch(cari);
  const shown = Math.min(MAX_SHOWN, Math.max(STEP, Math.trunc(Number(jumlah)) || STEP));

  const [found, usage] = await Promise.all([
    // Satu lebih banyak, untuk tahu apakah masih ada yang lain.
    getMemories({ kind, category, isFavorite, search }, shown + 1),
    getMemoryUsage(),
  ]);
  const memories = found.slice(0, shown);
  const filters: Filters = { jenis: kind, kategori: category, favorit: isFavorite ? "1" : undefined, cari: search };
  const isFiltered = Boolean(kind || category || isFavorite || search);
  const tabHref = (jenis?: MemoryKind) => getHref({ ...filters, jenis });

  return (
    <>
      <PageHeader
        title="Ruang Kenangan"
        subtitle="Simpan momen berharga bersama keluarga."
        back={{ href: "/family", label: "Keluarga" }}
      />
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex min-h-9 items-center gap-2 rounded-button bg-notice-bg px-3.5 text-[0.9375rem] font-semibold text-notice">
            <Lock aria-hidden size={17} /> Hanya kamu
          </p>
          <LinkButton href={kind ? `${PATH}/new?jenis=${kind}` : `${PATH}/new`} className="max-sm:w-full">
            <Plus aria-hidden size={20} /> Tambah kenangan
          </LinkButton>
        </div>

        <LinkTabs
          label="Jenis kenangan"
          current={tabHref(kind)}
          tabs={[
            { href: tabHref(), label: "Semua", Icon: LayoutGrid },
            ...(Object.keys(MEMORY_KINDS) as MemoryKind[]).map((id) => ({
              href: tabHref(id),
              label: MEMORY_KINDS[id].label,
              Icon: KIND_ICONS[id],
            })),
          ]}
        />

        {(memories.length > 0 || isFiltered) && (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <nav aria-label="Saring kenangan">
              <ul className="flex flex-wrap gap-2">
                <li>
                  <Link
                    href={getHref({ ...filters, favorit: isFavorite ? undefined : "1" })}
                    scroll={false}
                    aria-current={isFavorite || undefined}
                    className={FILTER}
                  >
                    <Heart aria-hidden size={18} strokeWidth={1.7} className="text-link" /> Favorit
                  </Link>
                </li>
                {Object.entries(MEMORY_CATEGORIES).map(([id, { label }]) => (
                  <li key={id}>
                    <Link
                      href={getHref({ ...filters, kategori: id === category ? undefined : id })}
                      scroll={false}
                      aria-current={id === category || undefined}
                      className={FILTER}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <form action={PATH} role="search" className="relative lg:w-80">
              {kind && <input type="hidden" name="jenis" value={kind} />}
              {category && <input type="hidden" name="kategori" value={category} />}
              {isFavorite && <input type="hidden" name="favorit" value="1" />}
              <input
                key={search}
                type="search"
                name="cari"
                aria-label="Cari kenangan"
                placeholder="Cari kenangan"
                defaultValue={search}
                maxLength={SEARCH_MAX}
                className="h-12 w-full rounded-input border border-input-line bg-surface pr-13 pl-4 text-base placeholder:text-muted focus:border-action focus:ring-3 focus:ring-action/20 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Cari"
                className="absolute inset-y-0.5 right-0.5 grid w-11 place-items-center rounded-input text-link hover:bg-surface-2"
              >
                <Search aria-hidden size={20} />
              </button>
            </form>
          </div>
        )}

        {memories.length === 0 ? (
          <div className="flex items-center gap-4 rounded-card border border-line bg-surface p-5 shadow-card">
            <Images aria-hidden size={30} strokeWidth={1.5} className="shrink-0 text-link" />
            {isFiltered ? (
              <p>
                Belum ada kenangan yang cocok.{" "}
                <Link href={PATH} className="font-semibold text-link underline underline-offset-2">
                  Tampilkan semua
                </Link>
              </p>
            ) : (
              <p>Belum ada kenangan. Mulailah dari satu foto lama, atau satu nasihat yang selalu kamu ingat.</p>
            )}
          </div>
        ) : (
          groupByYear(memories).map(({ year, items }) => (
            <section key={year} aria-labelledby={`tahun-${year}`}>
              <h2 id={`tahun-${year}`} className="mb-3 flex items-center gap-3 font-heading text-lg font-semibold">
                {year}
                <span aria-hidden className="h-px flex-1 bg-line" />
              </h2>
              <ul className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {items.map((memory) => (
                  <MemoryCard key={memory.id} memory={memory} />
                ))}
              </ul>
            </section>
          ))
        )}

        {found.length > shown && shown < MAX_SHOWN && (
          <Link
            href={getHref({ ...filters, jumlah: String(shown + STEP) })}
            scroll={false}
            className="mx-auto flex min-h-11 w-fit items-center rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline"
          >
            Tampilkan lebih banyak
          </Link>
        )}

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line pt-4 text-[0.9375rem] text-muted">
          <p className="max-w-reading">
            Wali, keluarga, dan pengguna lain tidak bisa membuka ruang ini. Terpakai {formatMegabytes(usage.used_bytes)}{" "}
            dari {formatMegabytes(usage.quota_bytes)}.
          </p>
          {memories.length > 0 && (
            <a
              href="/api/memories/export"
              download
              className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-link underline-offset-4 hover:underline"
            >
              <Download aria-hidden size={19} /> Unduh semua catatan
            </a>
          )}
        </div>
      </div>
    </>
  );
}
