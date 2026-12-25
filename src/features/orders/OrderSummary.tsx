import type { ReactNode } from "react";
import { formatRupiah } from "@/features/programs/config";
import { ProductImage } from "@/features/programs/ProductImage";

type OrderSummaryProps = {
  title: string;
  programTitle: string;
  image: string | null;
  quantity: number;
  unit: string;
  unitPrice: number;
  /** Baris tambahan, berupa <SummaryRow>. */
  children?: ReactNode;
};

/** Ringkasan yang sama di pemilihan pembayaran, halaman pembayaran, dan status. */
export function OrderSummary({ title, programTitle, image, quantity, unit, unitPrice, children }: OrderSummaryProps) {
  return (
    <div>
      <div className="flex items-center gap-4">
        <ProductImage src={image} className="size-18" />
        <div className="min-w-0">
          <p className="font-heading text-[1.0625rem] leading-snug font-semibold">{title}</p>
          <p className="text-[0.9375rem] leading-snug text-muted">{programTitle}</p>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-line border-t border-line">
        <SummaryRow label="Jumlah">
          {quantity} {unit} × {formatRupiah(unitPrice)}
        </SummaryRow>
        {children}
        <SummaryRow label="Total">
          <span className="font-heading text-lg font-bold text-link">{formatRupiah(quantity * unitPrice)}</span>
        </SummaryRow>
      </dl>
    </div>
  );
}

export function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 text-right font-semibold break-words tabular-nums">{children}</dd>
    </div>
  );
}
