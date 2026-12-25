import { ArrowDownUp, ChevronRight } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterLink } from "@/components/ui/FilterLink";
import { SearchForm } from "@/components/ui/SearchForm";
import { normalizeSearch, SEARCH_MAX } from "@/features/journal/config";
import { requireAccount } from "@/features/profile/account";
import { formatRupiah, PROGRAM_PATHS, type ProgramKind } from "@/features/programs/config";
import { ProductImage } from "@/features/programs/ProductImage";
import { formatDateTime, getDedicationLabel, type Order, type OrderStatus } from "./config";
import { getOrders } from "./data";
import { SimulationBadge, StatusBadge } from "./StatusBadge";

const STEP = 10;
const MAX_SHOWN = 500;

const FILTERS: Record<string, { label: string; statuses: OrderStatus[] }> = {
  menunggu: { label: "Menunggu pembayaran", statuses: ["pending_payment"] },
  diperiksa: { label: "Diverifikasi", statuses: ["proof_submitted", "under_review"] },
  berhasil: { label: "Berhasil", statuses: ["verified"] },
  diperbaiki: { label: "Perlu diperbaiki", statuses: ["rejected"] },
  dibatalkan: { label: "Dibatalkan", statuses: ["cancelled"] },
};

const EMPTY = {
  class: { title: "Belum ada kelas yang diikuti", description: "Kelas yang kamu daftar akan tampil di sini." },
  charity: { title: "Belum ada riwayat sedekah", description: "Sedekah tidak harus sekarang. Riwayatnya akan tampil di sini." },
};

export type HistoryParams = Record<string, string | string[] | undefined>;

/** Isi tab "Kelas saya" dan "Sedekah saya". */
export async function OrderHistory({ kind, params }: { kind: ProgramKind; params: HistoryParams }) {
  const { preferences } = await requireAccount();
  const status = typeof params.status === "string" && Object.hasOwn(FILTERS, params.status) ? params.status : undefined;
  const search = normalizeSearch(params.cari);
  const isOldestFirst = params.urut === "lama";
  const shown = Math.min(MAX_SHOWN, Math.max(STEP, Math.trunc(Number(params.jumlah)) || STEP));

  // Satu lebih banyak, untuk tahu apakah masih ada yang lain.
  const found = await getOrders(kind, { statuses: status ? FILTERS[status].statuses : undefined, search, isOldestFirst }, shown + 1);
  const orders = found.slice(0, shown);
  const path = PROGRAM_PATHS[kind];
  const filters = { status, cari: search, urut: isOldestFirst ? "lama" : undefined };

  function getHref(changes: Record<string, string | undefined>) {
    const entries = Object.entries({ tab: "saya", ...filters, ...changes });
    return `${path}?${new URLSearchParams(entries.filter((entry): entry is [string, string] => !!entry[1]))}`;
  }

  if (orders.length === 0 && !status && !search) {
    return <EmptyState scene="sprout" {...EMPTY[kind]} action={{ href: path, label: kind === "class" ? "Lihat kelas" : "Lihat program" }} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row-reverse lg:items-start lg:justify-between">
        <SearchForm
          action={path}
          label="Cari riwayat"
          placeholder="Nama atau nomor pesanan"
          defaultValue={search}
          maxLength={SEARCH_MAX}
          keep={{ tab: "saya", status, urut: filters.urut }}
          className="lg:w-80 lg:shrink-0"
        />
        <ul aria-label="Saring dan urutkan" className="flex flex-wrap gap-2">
          {Object.entries(FILTERS).map(([id, { label }]) => (
            <li key={id}>
              <FilterLink href={getHref({ status: id === status ? undefined : id })} isActive={id === status}>
                {label}
              </FilterLink>
            </li>
          ))}
          <li>
            <FilterLink href={getHref({ urut: isOldestFirst ? undefined : "lama" })} isActive={false}>
              <ArrowDownUp aria-hidden size={17} className="text-link" />
              {isOldestFirst ? "Terlama dulu" : "Terbaru dulu"}
            </FilterLink>
          </li>
        </ul>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          scene="search"
          title="Tidak ada yang cocok"
          description="Coba kata lain, atau tampilkan semuanya."
          action={{ href: `${path}?tab=saya`, label: "Tampilkan semua" }}
        />
      ) : (
        <ul className="stagger grid gap-3 xl:grid-cols-2">
          {orders.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} timezone={preferences.timezone} />
            </li>
          ))}
        </ul>
      )}

      {found.length > shown && shown < MAX_SHOWN && (
        <Link
          href={getHref({ jumlah: String(shown + STEP) })}
          scroll={false}
          className="mx-auto flex min-h-11 w-fit items-center rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline"
        >
          Tampilkan lebih banyak
        </Link>
      )}
    </div>
  );
}

function OrderCard({ order, timezone }: { order: Order; timezone: string }) {
  const dedication = getDedicationLabel(order);
  return (
    <Link
      href={`/family/payments/${order.id}`}
      className="card-link flex h-full gap-3.5 rounded-card border border-line bg-surface p-3.5 shadow-card sm:p-4"
    >
      <ProductImage src={order.option.image} className="size-16 sm:size-20" />
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span className="font-heading leading-snug font-semibold">
            {order.kind === "class" ? order.program.title : order.option.title}
          </span>
          <ChevronRight aria-hidden size={19} className="nudge mt-0.5 shrink-0 text-link" />
        </span>
        <span className="mt-0.5 block text-[0.9375rem] tabular-nums">
          {order.quantity} {order.option.unit}, <strong>{formatRupiah(order.total)}</strong>
        </span>
        {dedication && <span className="block text-[0.9375rem] break-words text-muted">Atas nama {dedication}</span>}
        <span className="block text-sm text-muted">{formatDateTime(order.created_at, timezone)}</span>
        <span className="mt-2 flex flex-wrap gap-1.5">
          <StatusBadge status={order.status} />
          {order.is_simulation && <SimulationBadge />}
        </span>
      </span>
    </Link>
  );
}
