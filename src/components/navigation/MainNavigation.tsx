"use client";

import { CalendarCheck, House, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { BrandLogo, LogoIcon } from "@/components/brand/BrandLogo";
import { DomeIcon } from "@/components/brand/DomeIcon";

const ITEMS = [
  { href: "/dashboard", label: "Beranda", Icon: House, also: ["/doa", "/academy", "/sahabat-ai"] },
  { href: "/missions", label: "Misi", Icon: CalendarCheck },
  { href: "/worship", label: "Ibadah", Icon: DomeIcon, also: ["/stories"] },
  { href: "/family", label: "Keluarga", Icon: UsersRound },
  { href: "/profile", label: "Profil", Icon: UserRound, also: ["/settings", "/journal"] },
];

/** Submenu Keluarga. Hanya tampil di sidebar desktop; di HP dan tablet isinya ada di halaman Keluarga. */
const FAMILY_ITEMS = [
  { href: "/family/care", label: "Bhakti Care" },
  { href: "/family/room", label: "Ruang Keluarga" },
  { href: "/family/letters", label: "Surat" },
  { href: "/family/time-capsule", label: "Kapsul Waktu" },
  { href: "/family/memories", label: "Ruang Kenangan" },
  { href: "/family/classes", label: "Kelas" },
  { href: "/family/charity", label: "Sedekah" },
];

/**
 * Satu navigasi dengan tiga bentuk:
 * bilah bawah di HP, sidebar ringkas di tablet, dan sidebar lengkap di desktop.
 */
export function MainNavigation() {
  const pathname = usePathname();
  const isWithin = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const activeIndex = ITEMS.findIndex(({ href, also }) => isWithin(href) || also?.some(isWithin));

  return (
    <nav
      aria-label="Navigasi utama"
      className="reading-hide fixed inset-x-0 bottom-0 z-20 border-t border-line bg-nav pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-22 md:overflow-y-auto md:border-t-0 md:border-r md:pb-0 md:short:pt-2 lg:w-58 xl:w-66"
    >
      <Link
        href="/dashboard"
        tabIndex={-1}
        aria-hidden
        className="hidden pt-7 pb-6 md:block md:short:hidden lg:px-6 xl:px-7"
      >
        <LogoIcon className="mx-auto w-11 lg:hidden" sizes="56px" />
        <span className="hidden lg:block">
          <BrandLogo />
        </span>
      </Link>

      <div className="mx-auto max-w-lg px-1 md:px-2 lg:px-3.5">
        <div className="relative">
          {/* Penanda halaman aktif. Bergeser ke menu yang baru dipilih. */}
          {activeIndex >= 0 && (
            <span
              aria-hidden
              style={{ "--index": activeIndex } as CSSProperties}
              className="absolute top-1.5 left-0 h-13.5 w-1/5 translate-x-[calc(var(--index)*100%)] px-1 transition-transform duration-300 ease-(--ease-calm) md:top-0 md:h-16 md:w-full md:translate-x-0 md:translate-y-[calc(var(--index)*(100%+4px))] md:px-0 lg:h-12.5"
            >
              <span className="block size-full rounded-button bg-nav-active" />
            </span>
          )}
          <ul className="relative flex md:flex-col md:gap-1">
            {ITEMS.map(({ href, label, Icon }, index) => {
              const isActive = index === activeIndex;
              return (
                <li key={href} className="min-w-0 flex-1 md:flex-none">
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`group flex h-16.5 flex-col items-center justify-center gap-1 rounded-button text-xs transition-colors duration-200 md:h-16 lg:h-12.5 lg:flex-row lg:justify-start lg:gap-3.5 lg:px-4 lg:text-base ${
                      isActive ? "font-bold text-on-nav-active" : "text-muted hover:text-ink md:hover:bg-surface-2"
                    }`}
                  >
                    <Icon
                      aria-hidden
                      size={23}
                      strokeWidth={isActive ? 2.1 : 1.6}
                      className="shrink-0 transition-transform duration-200 group-active:scale-90"
                    />
                    {label}
                  </Link>
                  {isActive && href === "/family" && (
                    <ul aria-label="Submenu Keluarga" className="mt-1 mb-2 hidden animate-fade-in space-y-0.5 lg:block">
                      {FAMILY_ITEMS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={isWithin(item.href) ? "page" : undefined}
                            className="group/sub flex min-h-10 items-center gap-3 rounded-input pr-2 pl-6 text-[0.9375rem] text-muted transition-colors hover:bg-surface-2 hover:text-ink aria-[current]:bg-primary-soft aria-[current]:font-bold aria-[current]:text-ink"
                          >
                            <span
                              aria-hidden
                              className="size-1.5 shrink-0 rounded-full border border-current group-aria-[current]/sub:bg-current"
                            />
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </nav>
  );
}
