/** Bukit, masjid, dan daun di bagian bawah halaman pilih usia, mengikuti gambar referensi. */
export function HillsScene({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none overflow-hidden ${className}`}>
      <svg viewBox="0 0 1200 150" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/5 w-full">
        <path d="M0 40c220-60 360 40 560 60s420-90 640-50v100H0Z" fill="var(--sage-wash)" fillOpacity="0.35" />
        <path d="M0 100c260-60 460 20 700 20s380-50 500-40v70H0Z" fill="var(--sage-wash)" fillOpacity="0.55" />
      </svg>
      <svg viewBox="0 0 200 200" className="absolute bottom-0 left-0 h-full">
        <g fill="var(--sage-wash)">
          <path d="M72 44c2 14 58 28 58 66 0 7-2 12-5 16H19c-3-4-5-9-5-16 0-38 56-52 58-66Z" />
          <path d="M16 132h112v68H16ZM158 96c1 8 24 14 24 32 0 4-1 6-2 8h-44c-1-2-2-4-2-8 0-18 23-24 24-32ZM134 140h48v60h-48Z" />
        </g>
        <path d="M79 14a13 13 0 1 0 6 20 15 15 0 0 1-6-20Z" fill="var(--gold)" />
        <path
          d="M44 200v-30c0-14 8-20 18-28 10 8 18 14 18 28v30ZM94 200v-24c0-7 4-11 9-15 5 4 9 8 9 15v24ZM150 200v-20c0-7 4-11 8-15 4 4 8 8 8 15v20Z"
          fill="var(--bg)"
          fillOpacity="0.8"
        />
      </svg>
      <svg viewBox="0 0 150 180" className="absolute right-0 bottom-0 h-full">
        <path d="M96 180c4-50 6-90 18-150" fill="none" stroke="var(--leaf-to)" strokeWidth="2.5" />
        <g fill="var(--leaf-from)" stroke="var(--leaf-to)" strokeWidth="1">
          <path d="M112 60C88 44 92 16 128 0c12 26 8 48-16 60ZM104 110C76 108 60 90 58 62c28 4 46 20 46 48ZM106 104c2-26 18-42 44-46 0 28-16 44-44 46ZM98 156C70 160 44 148 32 124c28-6 54 6 66 32ZM98 154c8-24 26-36 52-36-4 26-24 40-52 36Z" />
        </g>
      </svg>
    </div>
  );
}
