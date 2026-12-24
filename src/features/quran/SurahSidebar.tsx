"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SURAHS } from "./catalog";

/** Daftar surah di samping bacaan, hanya untuk layar lebar. */
export function SurahSidebar({ current }: { current: number }) {
  const listRef = useRef<HTMLUListElement>(null);

  // Menggeser daftar ke surah yang dibuka, tanpa menggerakkan halaman.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && active) list.scrollTop = active.offsetTop - list.clientHeight / 3;
  }, [current]);

  return (
    <nav aria-label="Daftar surah" className="reading-hide sticky top-6 hidden xl:block">
      <ul
        ref={listRef}
        className="relative max-h-[calc(100dvh-48px)] overflow-y-auto rounded-card border border-line bg-surface p-2 shadow-card"
      >
        {SURAHS.map(({ number, name }) => (
          <li key={number}>
            <Link
              href={`/worship/quran/${number}`}
              prefetch={false}
              aria-current={number === current ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-input px-3 ${
                number === current ? "bg-primary-soft font-bold text-link" : "hover:bg-surface-2"
              }`}
            >
              <span className="w-7 text-right text-sm text-muted tabular-nums">{number}</span>
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
