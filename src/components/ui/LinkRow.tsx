import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

type LinkRowProps = {
  href: string;
  Icon: LucideIcon;
  label: string;
  description?: string;
  /** "soft" = berlatar hijau lembut, untuk fitur yang ditonjolkan. */
  tone?: "plain" | "soft";
};

/**
 * Baris tautan dengan ikon di kiri dan panah di kanan. Kartunya `@container`: saat sempit,
 * misalnya dua sebaris di HP, penjelasannya disembunyikan supaya namanya tetap terbaca.
 */
export function LinkRow({ href, Icon, label, description, tone = "plain" }: LinkRowProps) {
  return (
    <Link
      href={href}
      className={`card-link @container flex min-h-18 items-center rounded-card border border-line shadow-card in-[.bento-cards]:h-full in-[li]:h-full ${
        tone === "soft" ? "bg-primary-soft" : "bg-surface"
      }`}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-3 @min-[15rem]:gap-4 @min-[15rem]:px-4">
        <Icon aria-hidden strokeWidth={1.5} className="size-6 shrink-0 text-link @min-[15rem]:size-7" />
        <span className="min-w-0 flex-1">
          <span className="block text-[0.9375rem] leading-snug font-semibold break-words @min-[15rem]:text-base">
            {label}
          </span>
          {description && (
            <span className="hidden text-[0.9375rem] leading-snug text-muted @min-[15rem]:mt-0.5 @min-[15rem]:block">
              {description}
            </span>
          )}
        </span>
        <ChevronRight aria-hidden className="nudge size-4.5 shrink-0 text-link @min-[15rem]:size-5" />
      </span>
    </Link>
  );
}
