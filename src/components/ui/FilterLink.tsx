import Link from "next/link";
import type { ReactNode } from "react";

/** Saringan yang bisa dinyalakan dan dimatikan lewat alamat halaman. */
export function FilterLink({ href, isActive, children }: { href: string; isActive: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={isActive || undefined}
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-button border border-line bg-surface px-3.5 text-[0.9375rem] font-semibold transition-colors hover:border-input-line aria-[current]:border-action aria-[current]:bg-primary-soft"
    >
      {children}
    </Link>
  );
}
