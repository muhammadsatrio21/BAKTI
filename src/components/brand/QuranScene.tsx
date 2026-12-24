/** Al-Qur'an terbuka di atas rehal, di bawah lengkung emas. */
export function QuranScene({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 220 190" fill="none" preserveAspectRatio="xMaxYMax meet" className={className}>
      <path
        d="M38 192V92c0-20 9-32 26-41 19-10 35-21 46-37 11 16 27 27 46 37 17 9 26 21 26 41v100"
        fill="#fff"
        fillOpacity="0.06"
        stroke="var(--gold)"
        strokeWidth="2.5"
      />
      {/* Rehal */}
      <path d="M66 178 132 120l10 8-60 56ZM154 178 88 120l-10 8 60 56Z" fill="#8aa892" />
      {/* Sampul, lalu dua halaman */}
      <path d="M110 126C92 112 68 108 40 112v-6l6-46h128l6 46v6c-28-4-52 0-70 14Z" fill="var(--gold)" />
      <path d="M110 118C94 104 72 100 46 103l6-48c22-2 42 3 58 16Z" fill="#f8f5ee" />
      <path d="M110 118c16-14 38-18 64-15l-6-48c-22-2-42 3-58 16Z" fill="#eef0e6" />
      <g stroke="#a8bfa9" strokeWidth="2" strokeLinecap="round">
        <path d="M61 66c14 0 27 3 38 10M59 77c15 0 28 3 40 10M57 88c16 0 30 3 42 10" />
        <path d="M159 66c-14 0-27 3-38 10M161 77c-15 0-28 3-40 10M163 88c-16 0-30 3-42 10" />
      </g>
      <path d="M110 71v47" stroke="#a8bfa9" strokeWidth="1.5" />
    </svg>
  );
}
