import { Download } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { formatRupiah } from "@/features/programs/config";
import type { Order, PaymentAccount } from "./config";
import { CopyButton } from "./CopyButton";

/** Tujuan pembayaran. `account` kosong selama simulasi, jadi rekening dan QRIS tidak pernah tampil. */
export function PaymentPanel({ order, account }: { order: Order; account: PaymentAccount | null }) {
  return order.method === "qris" ? <QrisPanel account={account} /> : <BankPanel order={order} account={account} />;
}

function QrisPanel({ account }: { account: PaymentAccount | null }) {
  return (
    <Card aria-label="Pembayaran QRIS">
      <div className="mx-auto max-w-80 overflow-hidden rounded-card border border-line bg-white">
        {account?.qris_image ? (
          // eslint-disable-next-line @next/next/no-img-element -- QRIS ditampilkan persis seperti berkas aslinya
          <img src={account.qris_image} alt={`QRIS ${account.holder}`} className="w-full" />
        ) : (
          <>
            <svg aria-hidden viewBox="0 0 200 170" className="w-full">
              <path
                d="M62 62V52a8 8 0 0 1 8-8h10M120 44h10a8 8 0 0 1 8 8v10M138 108v10a8 8 0 0 1-8 8h-10M80 126H70a8 8 0 0 1-8-8v-10"
                fill="none"
                stroke="#365e4b"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </svg>
            <p className="bg-primary-soft px-3 py-2.5 text-center font-semibold text-ink">Pratinjau QRIS • Simulasi</p>
          </>
        )}
      </div>
      {account?.qris_image ? (
        <>
          <p className="mt-3 text-center font-semibold">{account.holder}</p>
          <a
            href={account.qris_image}
            download
            className="mx-auto mt-2 flex min-h-11 w-fit items-center gap-2 rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline"
          >
            <Download aria-hidden size={19} /> Simpan QRIS
          </a>
          <Steps>
            <li>Pindai QRIS dengan aplikasi bank atau dompet digital.</li>
            <li>Membayar dari HP yang sama? Simpan QRIS, lalu pilih gambarnya dari galeri di aplikasi pembayaranmu.</li>
            <li>Pastikan nama penerima dan totalnya sesuai, lalu simpan buktinya.</li>
          </Steps>
        </>
      ) : (
        <p className="mx-auto mt-4 max-w-sm text-center text-muted">
          QRIS resmi belum tersedia. Kodenya akan tampil di sini setelah dikonfirmasi pengelola.
        </p>
      )}
    </Card>
  );
}

function BankPanel({ order, account }: { order: Order; account: PaymentAccount | null }) {
  if (!account?.account_number) {
    return (
      <Card aria-label="Transfer Bank">
        <dl className="divide-y divide-line">
          {["Bank", "Nomor rekening", "Atas nama"].map((label) => (
            <Row key={label} label={label}>
              <span className="text-muted">Belum tersedia</span>
            </Row>
          ))}
        </dl>
        <p className="mt-3 border-t border-line pt-4 text-muted">
          Rekening resmi akan tampil di sini setelah dikonfirmasi pengelola.
        </p>
      </Card>
    );
  }
  return (
    <Card aria-label="Transfer Bank">
      <dl className="divide-y divide-line">
        <Row label="Bank">{account.bank_name}</Row>
        <Row
          label="Nomor rekening"
          action={<CopyButton value={account.account_number} label="nomor rekening" />}
        >
          {account.account_number}
        </Row>
        <Row label="Atas nama">{account.holder}</Row>
        <Row label="Nominal transfer" action={<CopyButton value={String(order.total)} label="nominal" />}>
          {formatRupiah(order.total)}
        </Row>
      </dl>
      <Steps>
        <li>Transfer sesuai nominal di atas.</li>
        <li>Pastikan nama penerimanya sama sebelum menekan kirim.</li>
        <li>Simpan buktinya, lalu unggah di bawah.</li>
      </Steps>
    </Card>
  );
}

const Row = ({ label, action, children }: { label: string; action?: ReactNode; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
    <div className="min-w-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-[1.0625rem] font-semibold break-words tabular-nums">{children}</dd>
    </div>
    {action}
  </div>
);

const Steps = ({ children }: { children: ReactNode }) => (
  <ol className="mt-3 list-decimal space-y-1.5 border-t border-line pt-4 pl-5 text-[0.9375rem] marker:font-semibold marker:text-link">
    {children}
  </ol>
);
