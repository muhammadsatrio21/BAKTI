import { ChevronRight, SquarePlus } from "lucide-react";
import Link from "next/link";

export function InitiativeLink() {
  return (
    <Link
      href="/missions/initiative"
      className="card-link flex min-h-18 items-center gap-4 rounded-card border border-line bg-primary-soft px-4 py-3 shadow-card"
    >
      <SquarePlus aria-hidden size={28} strokeWidth={1.6} className="shrink-0 text-link" />
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-[1.0625rem] font-semibold">Bhakti Tanpa Disuruh</span>
        <span className="block text-[0.9375rem] text-muted">Catat kebaikanmu sendiri</span>
      </span>
      <ChevronRight aria-hidden size={22} className="nudge shrink-0 text-link" />
    </Link>
  );
}
