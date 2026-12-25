/** Kubah, menara, dan ranting di samping judul Kelas dan Sedekah, mengikuti gambar referensi. */
export function MosqueScene() {
  return (
    <svg aria-hidden viewBox="0 0 220 150" className="block w-full">
      <path d="M58 150V72c0-30 34-42 52-62 18 20 52 32 52 62v78Z" fill="var(--sage-wash)" fillOpacity="0.35" />
      <g fill="var(--sage-wash)" fillOpacity="0.85">
        <path d="M109 56c2 11 34 19 34 42 0 5-1 9-3 12H78c-2-3-3-7-3-12 0-23 32-31 34-42Z" />
        <path d="M72 114h74v36H72ZM151 82c1 6 8 8 8 14v54h-16V96c0-6 7-8 8-14Z" />
      </g>
      <path d="M112 34a9 9 0 1 0 5 13 10 10 0 0 1-5-13Z" fill="var(--gold)" />
      <path d="M97 150v-14c0-8 6-11 12-16 6 5 12 8 12 16v14Z" fill="var(--bg)" fillOpacity="0.85" />
      <g fill="none" stroke="var(--leaf-to)" strokeWidth="1.8" strokeLinecap="round">
        <path d="M54 150C50 122 40 100 26 82M176 150c2-28 10-50 26-72" />
        <path d="M44 120c-12 0-22-3-32-10M186 116c10-2 20-8 27-17" stroke="var(--gold)" />
      </g>
      <g fill="var(--leaf-from)" stroke="var(--leaf-to)" strokeWidth="0.8">
        <path d="M26 82C12 72 10 58 16 44c14 8 18 22 10 38ZM38 100c-2-16 6-28 20-34 4 15-4 28-20 34ZM48 126c-16 2-28-5-34-18 16-3 29 3 34 18Z" />
        <path d="M202 78c-8-15-3-29 12-37 5 14 2 28-12 37ZM189 98c-15-7-21-19-17-34 14 7 21 19 17 34ZM180 124c5-15 17-21 34-18-6 13-18 20-34 18Z" />
      </g>
      <g fill="var(--gold)">
        <circle cx="10" cy="109" r="3.6" />
        <circle cx="22" cy="117" r="3" />
        <circle cx="214" cy="97" r="3.6" />
        <circle cx="203" cy="110" r="3" />
      </g>
    </svg>
  );
}
