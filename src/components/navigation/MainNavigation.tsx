"use client";

import { BookOpen, Flag, House, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo, LogoIcon } from "@/components/brand/BrandLogo";

const ITEMS = [
  { href: "/dashboard", label: "Beranda", Icon: House, also: ["/doa", "/academy"] },
  { href: "/missions", label: "Misi", Icon: Flag },
  { href: "/worship", label: "Ibadah", Icon: BookOpen },
  { href: "/family", label: "Keluarga", Icon: UsersRound },
  { href: "/profile", label: "Profil", Icon: UserRound, also: ["/settings"] },
];

/**
 * Satu navigasi dengan tiga bentuk:
 * bilah bawah di HP, rel ikon di tablet, dan sidebar lengkap di desktop.
 */
export function MainNavigation() {
  const pathname = usePathname();
  const isWithin = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      aria-label="Navigasi utama"
      className="reading-hide fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] sm:inset-y-0 sm:right-auto sm:w-24 sm:overflow-y-auto sm:border-t-0 sm:border-r sm:pb-0 lg:w-64"
    >
      <Link href="/dashboard" tabIndex={-1} aria-hidden className="hidden px-6 pt-8 pb-6 sm:block">
        <LogoIcon className="mx-auto w-11 lg:hidden" sizes="56px" />
        <span className="hidden lg:block">
          <BrandLogo />
        </span>
      </Link>

      <ul className="mx-auto flex max-w-lg sm:flex-col sm:gap-1 sm:px-2 lg:px-4">
        {ITEMS.map(({ href, label, Icon, also }) => {
          const isActive = isWithin(href) || also?.some(isWithin);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs transition-colors sm:rounded-button lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-base ${
                  isActive
                    ? "font-bold text-link after:absolute after:bottom-0 after:h-[3px] after:w-10 after:rounded-full after:bg-action sm:bg-primary-soft sm:after:hidden"
                    : "text-muted hover:text-ink sm:hover:bg-surface-2"
                }`}
              >
                <Icon aria-hidden size={23} strokeWidth={isActive ? 2.2 : 1.6} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
