import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

type LinkRowProps = { href: string; Icon: LucideIcon; label: string; description?: string };

/** Baris tautan dengan ikon di kiri dan panah di kanan. */
export function LinkRow({ href, Icon, label, description }: LinkRowProps) {
  return (
    <Link
      href={href}
      className="flex min-h-18 items-center gap-4 rounded-card border border-line bg-surface px-4 py-3 shadow-card transition-colors hover:border-input-line"
    >
      <Icon aria-hidden size={27} strokeWidth={1.5} className="shrink-0 text-link" />
      <span aria-hidden className="h-9 w-px shrink-0 bg-line" />
      <span className="min-w-0 flex-1">
        <span className="block leading-snug font-semibold break-words">{label}</span>
        {description && <span className="block text-[15px] text-muted">{description}</span>}
      </span>
      <ChevronRight aria-hidden size={21} className="shrink-0 text-link" />
    </Link>
  );
}
