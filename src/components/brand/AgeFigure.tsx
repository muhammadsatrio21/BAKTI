import type { ReactNode } from "react";
import type { AgeGroup } from "@/features/profile/options";

const SKIN = "#f2cfa3";
const SKIN_SHADE = "#e4ba89";
const HAIR = "#33312b";
const GREEN = "#4f7d5c";
const GREEN_DARK = "#2f5b43";
const CREAM = "#faf5e9";
const CREAM_SHADE = "#e3d8c2";
const SAND = "#e6d2b5";
const SAND_SHADE = "#d1b993";

/** Kopiah putih dan rambut, dipakai Anak dan Dewasa. Wajah sengaja tanpa detail. */
function KopiahHead({ y, scale = 1 }: { y: number; scale?: number }) {
  return (
    <g transform={`translate(80 ${y}) scale(${scale})`}>
      <path d="M-10 18h20v20c-4 8-16 8-20 0Z" fill={SKIN_SHADE} />
      <ellipse cx="-24" cy="4" rx="5" ry="6.5" fill={SKIN_SHADE} />
      <ellipse cx="24" cy="4" rx="5" ry="6.5" fill={SKIN_SHADE} />
      <path d="M-24-8c0-12 10-16 24-16s24 4 24 16v10c0 18-11 28-24 28S-24 20-24 2Z" fill={SKIN} />
      <path d="M-26 3c-3-12-1-20 3-23h46c4 3 6 11 3 23-3-3-4-7-4.5-12C11-5-11-5-21.5-9-22-4-23 0-26 3Z" fill={HAIR} />
      <path d="M-26-12c-3-22 9-34 26-34s29 12 26 34c-15-6-37-6-52 0Z" fill={CREAM} />
      <path d="M-26-12c15-6 37-6 52 0l-.6-6c-15-5-36-5-50.8 0Z" fill={CREAM_SHADE} />
    </g>
  );
}

function Child() {
  return (
    <>
      <path d="M36 162c0-27 14-42 34-44h20c20 2 34 17 34 44Z" fill={GREEN} />
      <KopiahHead y={82} />
      <path d="M68 117c3 7 21 7 24 0l5 3c-5 11-29 11-34 0Z" fill={GREEN_DARK} />
      {/* Buku terbuka, sampulnya menghadap ke depan. */}
      <path d="M52 129c10-3 20-2 28 3 8-5 18-6 28-3v6H52Z" fill={CREAM} />
      <path d="M50 132c11-2 21-1 30 4 9-5 19-6 30-4v26c-11-2-21-1-30 4-9-5-19-6-30-4Z" fill={GREEN_DARK} />
      <path d="M80 136v26" stroke={GREEN} strokeWidth="1.5" />
      <path d="M95 141c5 1 7 5 6 10-5 0-8-4-6-10Z" fill="var(--gold)" />
      <ellipse cx="51" cy="149" rx="6" ry="7" fill={SKIN} />
      <ellipse cx="109" cy="149" rx="6" ry="7" fill={SKIN} />
    </>
  );
}

function Teen() {
  return (
    <>
      {/* Tas punggung di belakang badan. */}
      <path d="M36 162v-28c0-10 6-16 16-16h10v44Z" fill={GREEN_DARK} />
      <path d="M44 162c0-22 12-34 36-34s38 12 40 34Z" fill={CREAM_SHADE} />
      <path
        d="M80 28c-27 0-37 20-37 46 0 22-2 36-7 50 11 13 27 19 45 19s34-6 45-19c-6-14-9-28-9-50 0-26-10-46-37-46Z"
        fill={GREEN}
      />
      <path d="M80 42c-17 0-25 13-25 31 0 20 11 33 25 33s25-13 25-33c0-18-8-31-25-31Z" fill={GREEN_DARK} />
      <path d="M80 47c-14 0-21 11-21 27 0 17 10 28 21 28s21-11 21-28c0-16-7-27-21-27Z" fill={SKIN} />
      <path
        d="M56 104c9 13 33 17 52 7M64 121c14 8 32 8 46-1"
        fill="none"
        stroke={GREEN_DARK}
        strokeOpacity="0.55"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M52 128c-3 11-4 22-4 34" fill="none" stroke={GREEN_DARK} strokeWidth="8" strokeLinecap="round" />
      <path d="M44 146c5-4 13-3 15 2 1 6-3 10-8 10-6 0-10-7-7-12Z" fill={SKIN} />
    </>
  );
}

function Adult() {
  return (
    <>
      <path d="M22 162c1-26 16-38 46-43h24c30 5 45 17 46 43Z" fill={GREEN} />
      <KopiahHead y={76} scale={0.96} />
      <path d="M67 114l13 15 13-15 7 4c-2 9-10 16-20 16s-18-7-20-16Z" fill={GREEN_DARK} />
      <path d="M80 131v31" stroke={GREEN_DARK} strokeWidth="2" />
      <circle cx="80" cy="142" r="1.8" fill={CREAM} />
      <circle cx="80" cy="152" r="1.8" fill={CREAM} />
      <path d="M108 122l10 4-26 36H80Z" fill={CREAM_SHADE} />
    </>
  );
}

function Senior() {
  return (
    <>
      <path d="M20 162c2-20 18-32 60-32s58 12 60 32Z" fill={GREEN} />
      <path
        d="M80 30c-28 0-38 20-38 46 0 24-6 38-16 52 13 16 33 23 54 23s41-7 54-23c-10-14-16-28-16-52 0-26-10-46-38-46Z"
        fill={SAND}
      />
      <path d="M80 44c-17 0-25 13-25 31 0 20 11 33 25 33s25-13 25-33c0-18-8-31-25-31Z" fill={SAND_SHADE} />
      <path d="M80 49c-14 0-21 11-21 27 0 17 10 28 21 28s21-11 21-28c0-16-7-27-21-27Z" fill={SKIN} />
      <path
        d="M54 107c12 14 38 17 58 5M44 128c22 13 52 12 72-2"
        fill="none"
        stroke={SAND_SHADE}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <g fill={CREAM} fillOpacity="0.45" stroke="#5b4c36" strokeWidth="2">
        <circle cx="70.5" cy="77" r="8" />
        <circle cx="89.5" cy="77" r="8" />
        <path d="M78.5 76c1-1 2-1 3 0M62.5 75l-3-1M97.5 75l3-1" fill="none" />
      </g>
    </>
  );
}

const FIGURES: Record<AgeGroup, () => ReactNode> = { under_13: Child, teen: Teen, adult: Adult, senior: Senior };

/** Daun di sisi kiri lengkung. */
function Leaves() {
  return (
    <g fill="var(--leaf-to)">
      <path d="M20 160c2-18 0-32-6-46" fill="none" stroke="var(--leaf-to)" strokeWidth="1.8" />
      <path d="M14 116C4 110 2 100 5 90c9 6 13 16 9 26ZM19 134C8 134 0 127-2 117c11 0 20 7 21 17ZM18 128c0-11 6-19 16-22 1 11-5 20-16 22ZM21 150c-9 2-18-2-23-11 10-2 20 2 23 11ZM20 146c2-10 10-16 20-16-2 10-10 16-20 16Z" />
    </g>
  );
}

/** Satu tokoh tanpa wajah untuk tiap kelompok usia, digambar ulang sebagai SVG mengikuti gambar referensi. */
export function AgeFigure({ group, className = "" }: { group: AgeGroup; className?: string }) {
  const Figure = FIGURES[group];
  return (
    <svg aria-hidden viewBox="0 0 160 160" className={className}>
      <path d="M6 160V80C6 38 38 8 80 8s74 30 74 72v80Z" fill="var(--figure-arch)" />
      <Leaves />
      <Figure />
    </svg>
  );
}

/**
 * Dua tokoh berdampingan untuk bagian atas Beranda Anak dan Remaja.
 * Selalu berpasangan karena BHAKTI tidak menanyakan jenis kelamin.
 */
export function YouthPair({ group, className = "" }: { group: "under_13" | "teen"; className?: string }) {
  const Boy = group === "under_13" ? Child : Adult;
  return (
    <svg aria-hidden viewBox="0 0 160 160" className={className}>
      <path
        d="M10 162V70c0-16 8-25 22-32C50 29 68 20 80 3c12 17 30 26 48 35 14 7 22 16 22 32v92"
        fill="var(--figure-arch)"
        stroke="var(--sage-wash)"
        strokeWidth="4"
      />
      <Leaves />
      <g transform={group === "under_13" ? "translate(54 60) scale(0.63)" : "translate(48 44) scale(0.73)"}>
        <Teen />
      </g>
      <g transform={group === "under_13" ? "translate(4 46) scale(0.72)" : "translate(-1 36) scale(0.78)"}>
        <Boy />
      </g>
    </svg>
  );
}
