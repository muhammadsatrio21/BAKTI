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

/** Amplop tersegel dan jam, di atas kartu hijau tua. Untuk halaman Kapsul Waktu. */
export function SealedEnvelopeScene({ className = "" }: SceneProps) {
  return (
    <svg aria-hidden viewBox="0 0 240 190" fill="none" className={`overflow-visible ${className}`}>
      <path d="M0 190c40-34 78-24 112-44 40-24 84-22 128-14 160 28 320-20 500-10v68Z" fill="#6f9878" fillOpacity="0.45" />
      <path d="M36 28a15 15 0 1 0 8 23 18 18 0 0 1-8-23Z" fill="var(--gold)" />
      <g fill="var(--gold)">
        <path d="m92 18 2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM214 74l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" />
      </g>
      {/* Jam di belakang amplop. */}
      <circle cx="164" cy="62" r="42" fill="#2a5039" stroke="var(--gold)" strokeWidth="5" />
      <path
        d="M164 30v6M164 88v6M132 62h6M190 62h6"
        stroke="#f8f5ee"
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      <path d="M164 62V42M164 62l14 9" stroke="#f8f5ee" strokeWidth="4" strokeLinecap="round" />
      <circle cx="164" cy="62" r="4" fill="var(--gold)" />
      <g transform="rotate(-5 110 130)">
        <rect x="42" y="84" width="136" height="90" rx="9" fill="#f8f5ee" />
        <path d="m46 170 50-42 14 11 14-11 50 42Z" fill="#e6dcc4" fillOpacity="0.7" />
        <path
          d="M44 87c2-2 4-3 7-3h118c3 0 5 1 7 3l-58 47q-8 6-16 0Z"
          fill="#efe6d2"
          stroke="#dcceae"
          strokeWidth="1.5"
        />
        <circle cx="110" cy="130" r="15" fill="var(--gold)" />
        <path d="M110 138c-7-5-9-8-9-11 0-5 6-6 9-2 3-4 9-3 9 2 0 3-2 6-9 11Z" fill="#f8f5ee" />
      </g>
    </svg>
  );
}
