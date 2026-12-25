import { ExternalLink, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { FormAlert } from "@/components/ui/FormAlert";
import { LinkButton } from "@/components/ui/LinkButton";
import { cancelOrder } from "@/features/orders/actions";
import {
  canCancel,
  canPay,
  formatDateTime,
  getDedicationLabel,
  getTimeline,
  METHODS,
  STATUSES,
  type Order,
} from "@/features/orders/config";
import { getClassAccess, getOrder, getOrderEvents, getPaymentAccount, getProofUrl } from "@/features/orders/data";
import { OrderSummary, SummaryRow } from "@/features/orders/OrderSummary";
import { OrderTimeline } from "@/features/orders/OrderTimeline";
import { PaymentPanel } from "@/features/orders/PaymentPanel";
import { ProofUploader } from "@/features/orders/ProofUploader";
import { SimulationNotice } from "@/features/orders/SimulationNotice";
import { SimulationBadge, STATUS_STYLES, StatusBadge } from "@/features/orders/StatusBadge";
import { requireAccount } from "@/features/profile/account";
import { formatRupiah, formatSchedule, PROGRAM_PATHS } from "@/features/programs/config";
import { getProgram } from "@/features/programs/data";
import { isUuid } from "@/lib/ids";

export const metadata: Metadata = { title: "Pembayaran" };

const LINK =
  "inline-flex min-h-11 items-center gap-2 rounded-md px-1 font-semibold text-link underline-offset-4 hover:underline";

export default async function PaymentPage({ params }: PageProps<"/family/payments/[id]">) {
  const { preferences } = await requireAccount();
  const { id } = await params;
  const order = isUuid(id) ? await getOrder(id) : null;
  if (!order) notFound();
  const { timezone } = preferences;
  const isPaying = canPay(order.status);
  const [events, account, proofUrl] = await Promise.all([
    getOrderEvents(order.id),
    isPaying && !order.is_simulation ? getPaymentAccount(order) : null,
    getProofUrl(order.id),
  ]);

  const historyHref = `${PROGRAM_PATHS[order.kind]}?tab=saya`;
  const statusTitle = order.kind === "class" ? "Status pendaftaran" : "Status sedekah";
  const payTitle = order.method === "qris" ? "Pembayaran QRIS" : "Transfer Bank";

  return (
    <>
      <PageHeader
        title={isPaying ? payTitle : statusTitle}
        back={{ href: historyHref, label: order.kind === "class" ? "Kelas saya" : "Sedekah saya" }}
        isNarrow
      />
      <div className="mx-auto max-w-reading space-y-5">
        {isPaying ? (
          <>
            <div className="flex flex-col items-center gap-1 text-center">
              <StatusBadge status={order.status} />
              <p className="mt-2 text-muted">Total pembayaran</p>
              <p className="font-heading text-4xl font-bold text-link tabular-nums">{formatRupiah(order.total)}</p>
            </div>
            {order.is_simulation && <SimulationNotice />}
            {order.status === "rejected" && order.review_note && (
              <FormAlert tone="error">
                <strong>Bukti perlu diperbaiki.</strong> {order.review_note} Kamu bisa mengunggahnya lagi di bawah.
              </FormAlert>
            )}
            <PaymentPanel order={order} account={account} />
            {/* Tanpa rekening resmi, pesanan sungguhan tidak bisa dibayar. */}
            {(order.is_simulation || account) && (
              <ProofUploader orderId={order.id} isSimulation={order.is_simulation} />
            )}
          </>
        ) : (
          <StatusHero order={order} />
        )}

        <Card aria-label="Rincian pesanan">
          <OrderSummary
            title={order.option.title}
            programTitle={order.program.title}
            image={order.option.image}
            quantity={order.quantity}
            unit={order.option.unit}
            unitPrice={order.unit_price}
          >
            {getDedicationLabel(order) && <SummaryRow label="Atas nama">{getDedicationLabel(order)}</SummaryRow>}
            <SummaryRow label="Metode">{METHODS[order.method].label}</SummaryRow>
            <SummaryRow label="Nomor pesanan">{order.code}</SummaryRow>
            <SummaryRow label="Dibuat">{formatDateTime(order.created_at, timezone)}</SummaryRow>
          </OrderSummary>
          {order.status === "pending_payment" && (
            <Link href={getEditHref(order)} className={LINK}>
              <Pencil aria-hidden size={18} /> Ubah pesanan
            </Link>
          )}
          {proofUrl && (
            <a href={proofUrl} target="_blank" rel="noreferrer" className={LINK}>
              <ExternalLink aria-hidden size={18} /> Lihat bukti yang dikirim
            </a>
          )}
        </Card>

        {order.kind === "class" && order.status === "verified" && <ClassAccess order={order} timezone={timezone} />}

        <Card aria-labelledby="perkembangan">
          <h2 id="perkembangan" className="mb-4 font-heading text-lg font-semibold">
            Perkembangan
          </h2>
          <OrderTimeline steps={getTimeline(order, events)} timezone={timezone} />
        </Card>

        {!isPaying && (
          <LinkButton href={historyHref} className="w-full">
            {order.kind === "class" ? "Lihat kelas saya" : "Lihat riwayat sedekah"}
          </LinkButton>
        )}
        {canCancel(order) && (
          <ConfirmAction
            label={order.is_simulation && !isPaying ? "Akhiri simulasi" : "Batalkan pesanan"}
            question="Pesanan ini ditandai dibatalkan dan tetap ada di riwayatmu. Kamu bisa membuat yang baru kapan saja."
            confirmLabel="Batalkan pesanan"
            action={cancelOrder.bind(null, order.id)}
          />
        )}
      </div>
    </>
  );
}

const getEditHref = ({ kind, program_id, option_id, id }: Order) =>
  `${PROGRAM_PATHS[kind]}/${program_id}/${kind === "class" ? "daftar" : option_id}?pesanan=${id}`;

function getDescription({ status, kind, distribution }: Order): string {
  if (status === "cancelled") return "Tidak ada yang perlu kamu lakukan.";
  if (status !== "verified") return "Bukti pembayaran telah dikirim. Tunggu konfirmasi pengelola.";
  if (kind === "class") return "Pendaftaranmu sudah terkonfirmasi.";
  return distribution === "distributed"
    ? "Sedekahmu sudah disalurkan pengelola. Terima kasih."
    : "Terima kasih. Sedekahmu menunggu disalurkan pengelola.";
}

function StatusHero({ order }: { order: Order }) {
  const { Icon, tone } = STATUS_STYLES[order.status];
  return (
    <div className="flex animate-fade-in flex-col items-center text-center">
      <span className={`grid size-24 animate-pop place-items-center rounded-full ${tone}`}>
        <Icon aria-hidden size={42} strokeWidth={1.6} />
      </span>
      <h2 className="mt-4 font-heading text-2xl font-semibold">{STATUSES[order.status].label}</h2>
      <p className="mt-1 max-w-sm text-balance text-muted">
        {order.is_simulation && order.status !== "cancelled"
          ? "Ini hanya simulasi. Tidak ada uang yang berpindah dan tidak ada yang disalurkan."
          : getDescription(order)}
      </p>
      {order.is_simulation && (
        <div className="mt-3">
          <SimulationBadge />
        </div>
      )}
    </div>
  );
}

/** Tautan Zoom hanya datang dari database untuk peserta yang pembayarannya berhasil. */
async function ClassAccess({ order, timezone }: { order: Order; timezone: string }): Promise<ReactNode> {
  const [program, access] = await Promise.all([getProgram("class", order.program_id), getClassAccess(order.program_id)]);
  if (!program) return null;
  return (
    <Card aria-labelledby="akses">
      <h2 id="akses" className="mb-3 font-heading text-lg font-semibold">
        Akses kelas
      </h2>
      <ul className="divide-y divide-line">
        {program.sessions.map((session) => {
          const url = access.get(session.position);
          return (
            <li key={session.position} className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
              <div>
                <p className="font-semibold">Sesi {session.position}</p>
                <p className="text-[0.9375rem] text-muted">{formatSchedule(session.starts_at, timezone)}</p>
              </div>
              {url ? (
                <a href={url} target="_blank" rel="noreferrer" className={LINK}>
                  <ExternalLink aria-hidden size={18} /> Buka Zoom
                </a>
              ) : (
                <p className="text-[0.9375rem] text-muted">Tautan menyusul</p>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
