import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

type LinkRowProps = { href: string; Icon: LucideIcon; label: string; description?: string };

/**
 * Baris tautan dengan ikon di kiri dan panah di kanan. Tingginya mengikuti isi,
 * kecuali di dalam daftar: di sana setiap kartu sebaris dibuat sama tinggi.
 */
export function LinkRow({ href, Icon, label, description }: LinkRowProps) {
  return (
    <Link
      href={href}
      className="card-link flex min-h-18 in-[li]:h-full items-center gap-4 rounded-card border border-line bg-surface px-4 py-3 shadow-card"
    >
      <Icon aria-hidden size={27} strokeWidth={1.5} className="shrink-0 text-link" />
      <span aria-hidden className="h-9 w-px shrink-0 bg-line" />
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold break-words">{label}</span>
        {description && <span className="block text-[0.9375rem] text-muted">{description}</span>}
      </span>
      <ChevronRight aria-hidden size={21} className="nudge shrink-0 text-link" />
    </Link>
  );
}
