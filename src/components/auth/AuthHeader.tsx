"use client";

import { useEffect, useRef } from "react";

type AuthHeaderProps = {
  title: string;
  subtitle: string;
  /** Aktifkan saat isi halaman berganti, agar pembaca layar membacakan judul baru. */
  focusOnMount?: boolean;
};

export function AuthHeader({ title, subtitle, focusOnMount = false }: AuthHeaderProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (focusOnMount) headingRef.current?.focus();
  }, [focusOnMount]);

  return (
    <header className="mb-7 lg:mb-8">
      <h1
        ref={headingRef}
        tabIndex={focusOnMount ? -1 : undefined}
        className="font-heading text-[1.875rem] leading-tight font-semibold tracking-[-0.02em] outline-none sm:text-[2.125rem]"
      >
        {title}
      </h1>
      <p className="mt-1.5 text-[1.0625rem] leading-relaxed text-pretty text-muted">{subtitle}</p>
    </header>
  );
}
