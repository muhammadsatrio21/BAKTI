import type { ReactNode } from "react";

/** Gambar kecil untuk tampilan yang masih kosong. Semuanya memakai garis dan warna yang sama. */
const SCENES = {
  letter: (
    <>
      <rect x="22" y="30" width="76" height="52" rx="7" />
      <path d="m24 35 32 25c2.500 2 5.500 2 8 0l32-25" stroke="var(--gold)" />
      <path d="M76 19l3-9M87 22l7-7M94 30l9-2" stroke="var(--gold)" />
    </>
  ),
  photo: (
    <>
      <rect x="20" y="18" width="80" height="64" rx="8" />
      <circle cx="76" cy="38" r="7" fill="var(--gold)" stroke="none" />
      <path d="M21 71l21-22c2-2 5-2 7 0l17 18 8-8c2-2 5-2 7 0l18 16" />
    </>
  ),
  journal: (
    <>
      <path d="M36 14h46a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8H36a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6ZM43 14v72" />
      <path d="M53 34h26M53 46h18" />
      <path d="M58 72c0-9 5-14 16-15 0 10-6 15-16 15ZM58 72c0-6-2-9-7-11" stroke="var(--gold)" />
    </>
  ),
  capsule: (
    <>
      <path d="M36 14h48M36 86h48M41 14c0 20 17 24 17 36S41 66 41 86M79 14c0 20-17 24-17 36s17 16 17 36" />
      <path d="M47 82c2-9 8-13 13-13s11 4 13 13ZM51 31h18c-2 5-6 8-9 11-3-3-7-6-9-11Z" fill="var(--gold)" stroke="none" />
    </>
  ),
  sprout: (
    <>
      <path d="M26 82c20-9 48-9 68 0" />
      <path d="M60 76V46" stroke="var(--gold)" />
      <path d="M60 54C45 55 36 47 34 33c15 0 25 7 26 21ZM60 47c-1-15 8-25 26-28 0 16-9 27-26 28Z" fill="var(--gold)" stroke="none" />
    </>
  ),
  bookmark: (
    <>
      <path d="M60 28C50 20 36 18 22 20v54c14-2 28 0 38 8 10-8 24-10 38-8V20c-14-2-28 0-38 8ZM60 28v54" />
      <path d="M76 19v27l7-6 7 6V19Z" fill="var(--gold)" stroke="none" />
    </>
  ),
  search: (
    <>
      <circle cx="54" cy="46" r="27" />
      <path d="M74 66l20 19" />
      <path d="M41 47c5-9 14-12 26-10-2 12-11 18-22 15" stroke="var(--gold)" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type EmptySceneName = keyof typeof SCENES;

export function EmptyScene({ name, className = "" }: { name: EmptySceneName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 120 100"
      fill="none"
      stroke="var(--link)"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {SCENES[name]}
    </svg>
  );
}
