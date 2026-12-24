/** Balon obrolan berdaun dengan masjid dan bukit di belakangnya, untuk judul Sahabat Bhakti AI. */
export function ChatScene({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 260 170" fill="none" className={className}>
      <path d="M0 172c46-6 78-30 130-32 48-2 76-34 130-40v72Z" fill="var(--sage-wash)" fillOpacity="0.5" />
      <g fill="var(--sage-wash)">
        <path d="M200 66c1 9 26 16 26 36 0 5-1 8-3 11h-46c-2-3-3-6-3-11 0-20 25-27 26-36Z" />
        <path d="M178 111h46v26h-46ZM241 78c1 5 6 7 6 11v48h-12V89c0-4 5-6 6-11Z" />
      </g>
      <path d="M206 42a10 10 0 1 0 5 15 12 12 0 0 1-5-15Z" fill="var(--gold)" />
      <path d="M96 172c44-20 104-20 164-34v34Z" fill="var(--sage-wash)" />
      <g className="animate-letter-rise">
        <path
          d="M78 26c36 0 60 22 60 50s-24 50-60 50c-7 0-14-1-20-3l-26 14 6-26C25 102 18 90 18 76c0-28 24-50 60-50Z"
          fill="var(--primary-soft)"
        />
        <path d="M54 98c-6-32 12-50 52-50 2 34-16 56-44 52Z" fill="var(--action)" />
        <path d="M56 106c8-18 20-30 36-42" stroke="var(--primary-soft)" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g stroke="var(--gold)" strokeWidth="5" strokeLinecap="round">
        <path d="m134 24 6-12M146 38l13-6M124 14V2" />
      </g>
      <g fill="var(--gold)">
        <path d="M150 158v-22" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />
        <path d="M150 140c-14 0-20-8-20-18 13 0 20 7 20 18ZM151 136c0-13 7-20 20-20 0 12-7 20-20 20Z" />
      </g>
    </svg>
  );
}
