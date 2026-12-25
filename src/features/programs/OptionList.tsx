import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatRupiah, PROGRAM_PATHS, type Program } from "./config";
import { ProductImage } from "./ProductImage";

/** Pilihan sedekah. Setiap baris membuka halaman jumlah dan niatnya. */
export function OptionList({ program }: { program: Program }) {
  return (
    <ul className="stagger space-y-3">
      {program.options.map((option) => (
        <li key={option.id}>
          <Link
            href={`${PROGRAM_PATHS[program.kind]}/${program.id}/${option.id}`}
            className="card-link flex items-center gap-3 rounded-card border border-line bg-surface p-3"
          >
            <ProductImage src={option.image} className="size-20 sm:size-24" />
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-[1.0625rem] leading-snug font-semibold">{option.title}</span>
              <span className="mt-0.5 block text-[0.9375rem] leading-snug text-muted">{option.description}</span>
              <span className="mt-1.5 inline-block rounded-input bg-primary-soft px-2 py-0.5 text-[0.9375rem] tabular-nums">
                <strong>{formatRupiah(option.price)}</strong> / {option.unit}
              </span>
            </span>
            <ChevronRight aria-hidden size={20} className="nudge shrink-0 text-link" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
