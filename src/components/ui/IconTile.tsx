import type { LucideIcon } from "lucide-react";
import Link from "next/link";

type IconTileProps = { href: string; Icon: LucideIcon; label: string; layout?: "row" | "stack" };

/** Kartu kecil berisi ikon dan nama tujuan, untuk susunan dua kolom. */
export function IconTile({ href, Icon, label, layout = "row" }: IconTileProps) {
  return (
    <Link
      href={href}
      className={`flex h-full min-h-20 items-center gap-3 rounded-card border border-line bg-surface p-3.5 leading-snug font-semibold shadow-card transition-colors hover:border-input-line ${
        layout === "stack" ? "min-h-28 flex-col justify-center text-center" : ""
      }`}
    >
      <Icon aria-hidden size={layout === "stack" ? 34 : 29} strokeWidth={1.5} className="shrink-0 text-link" />
      <span className="min-w-0 text-balance break-words">{label}</span>
    </Link>
  );
}
