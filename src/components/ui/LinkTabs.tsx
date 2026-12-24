import type { LucideIcon } from "lucide-react";
import Link from "next/link";

type LinkTabsProps = {
  label: string;
  tabs: { href: string; label: string; Icon?: LucideIcon }[];
  /** `href` tab yang sedang dibuka. */
  current: string;
  className?: string;
};

/** Tab yang berpindah lewat alamat halaman, jadi tombol kembali di browser tetap berfungsi. */
export function LinkTabs({ label, tabs, current, className = "" }: LinkTabsProps) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex gap-1 rounded-button border border-line bg-surface p-1 shadow-card">
        {tabs.map(({ href, label: text, Icon }) => (
          <li key={href} className="min-w-0 flex-1">
            <Link
              href={href}
              scroll={false}
              aria-current={href === current ? "page" : undefined}
              className="flex min-h-11 items-center justify-center gap-2 rounded-input px-2.5 text-[0.9375rem] font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current]:bg-primary-soft aria-[current]:text-ink sm:px-6"
            >
              {Icon && <Icon aria-hidden size={18} strokeWidth={1.7} className="shrink-0 max-[359px]:hidden" />}
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
