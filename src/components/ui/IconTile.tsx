import type { LucideIcon } from "lucide-react";
import Link from "next/link";

export type IconTileProps = {
  href: string;
  Icon: LucideIcon;
  label: string;
  /** "row" = ikon di kiri, "stack" = ikon di atas, "compact" = seperti stack tetapi muat empat sebaris di HP. */
  layout?: "row" | "stack" | "compact";
};

const LAYOUTS = {
  row: { card: "min-h-20 gap-3 p-3.5", icon: "size-7.5" },
  stack: { card: "min-h-28 flex-col justify-center gap-3 p-3.5 text-center", icon: "size-8.5" },
  compact: {
    card: "min-h-21 flex-col justify-center gap-2 px-1 py-3 text-center text-xs min-[360px]:text-[13px] md:min-h-27 md:gap-3 md:text-base",
    icon: "size-7 md:size-8.5",
  },
};

/** Kartu kecil berisi ikon dan nama tujuan. */
export function IconTile({ href, Icon, label, layout = "row" }: IconTileProps) {
  const { card, icon } = LAYOUTS[layout];
  return (
    <Link
      href={href}
      className={`card-link flex h-full items-center rounded-card border border-line bg-surface leading-snug font-semibold shadow-card ${card}`}
    >
      <Icon aria-hidden strokeWidth={1.5} className={`shrink-0 text-link ${icon}`} />
      <span className="min-w-0 text-balance break-words">{label}</span>
    </Link>
  );
}
