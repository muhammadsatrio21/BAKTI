type SceneProps = { className?: string };

/** Amplop terbuka berisi surat, dengan masjid dan bukit di belakangnya. Untuk halaman Surat. */
export function OpenEnvelopeScene({ className = "" }: SceneProps) {
  return (
    <svg aria-hidden viewBox="0 0 260 170" fill="none" className={className}>
      <path d="M0 172c46-6 78-34 130-36 48-2 76-34 130-40v76Z" fill="var(--sage-wash)" fillOpacity="0.5" />
      <g fill="var(--sage-wash)">
        <path d="M194 62c1 9 26 16 26 36 0 5-1 8-3 11h-46c-2-3-3-6-3-11 0-20 25-27 26-36Z" />
        <path d="M172 107h46v30h-46ZM237 74c1 5 6 7 6 11v52h-12V85c0-4 5-6 6-11Z" />
      </g>
      <path d="M200 38a10 10 0 1 0 5 15 12 12 0 0 1-5-15Z" fill="var(--gold)" />
      <path d="M96 172c44-20 104-20 164-34v34Z" fill="var(--sage-wash)" />
      <g fill="var(--leaf-to)">
        <path d="M56 160C44 128 44 96 62 60" stroke="var(--leaf-to)" strokeWidth="2.5" />
        <path d="M62 66c-8-14-4-28 10-38 8 16 4 30-10 38ZM50 100c-16-4-24-16-24-32 16 4 24 16 24 32ZM52 96c0-16 8-28 24-32 0 16-8 28-24 32ZM48 134c-16 0-28-8-34-24 18-2 30 6 34 24ZM50 128c2-14 10-22 24-26 0 14-8 24-24 26Z" />
      </g>
      {/* Amplop: tutup, surat, lalu saku depan. */}
      <path d="m82 92 56-42 56 42v18H82Z" fill="var(--gold)" />
      <g className="animate-letter-rise">
        <path d="m92 72 88-8 4 70H96Z" fill="#fffdf8" stroke="#eadfc6" />
        <path d="M139 106c-12-8-17-14-17-20 0-9 12-12 17-3 5-9 17-6 17 3 0 6-5 12-17 20Z" fill="var(--gold)" />
      </g>
      <path d="M82 92v74h112V92l-56 38Z" fill="var(--gold)" />
      <path d="m82 166 46-43 10 7 10-7 46 43Z" fill="#fff" fillOpacity="0.22" />
    </svg>
  );
}
