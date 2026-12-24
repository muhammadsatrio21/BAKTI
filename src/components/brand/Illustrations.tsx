type IllustrationProps = { className?: string };

/** Masjid di dalam lengkung berbingkai emas, untuk kartu salat berikutnya. */
export function MosqueScene({ className = "" }: IllustrationProps) {
  return (
    <svg aria-hidden viewBox="0 0 300 260" fill="none" preserveAspectRatio="xMaxYMax meet" className={className}>
      <path
        d="M112 262V104c0-22 10-36 30-46 20-10 38-22 51-40 13 18 31 30 51 40 20 10 30 24 30 46v158"
        fill="#fff"
        fillOpacity="0.06"
        stroke="var(--gold)"
        strokeWidth="3"
      />
      <g fill="#a8bfa9" fillOpacity="0.75">
        {/* Kubah besar, kubah kecil, dan menara. */}
        <path d="M193 92c2 14 47 28 47 66 0 8-2 14-5 20h-84c-3-6-5-12-5-20 0-38 45-52 47-66Z" />
        <path d="M151 178h84v60h-84Z" />
        <path d="M137 170c1 7 17 12 17 27v41h-34v-41c0-15 16-20 17-27Z" />
        <path d="M253 118c1 6 8 9 8 16v104h-16V134c0-7 7-10 8-16Z" />
        <path d="M242 140h22v7h-22Z" />
      </g>
      <path d="M200 64a11 11 0 1 0 5 17 13 13 0 0 1-5-17Z" fill="var(--gold)" />
      <path d="M0 262c50-10 84-44 142-46 60-2 96-28 158-30v76Z" fill="#6f8f7a" />
      <path d="M96 262c50-28 120-34 204-40v40Z" fill="#8aa892" />
    </svg>
  );
}

/** Tunas emas di atas bukit. Tingginya bertambah sesuai level, dan tidak pernah layu. */
export function SproutScene({ level, className = "" }: IllustrationProps & { level: number }) {
  return (
    <svg aria-hidden viewBox="0 0 220 180" fill="none" preserveAspectRatio="xMaxYMax meet" className={className}>
      <path d="M0 182c40-8 70-40 122-46 40-4 66-26 98-36h300v82Z" fill="var(--sage-wash)" fillOpacity="0.55" />
      <path d="M30 182c40-26 110-40 190-30h300v30Z" fill="var(--sage-wash)" />
      <g transform={`translate(132 146) scale(${0.72 + Math.min(level, 5) * 0.07})`}>
        <g className="origin-bottom animate-sprout [transform-box:fill-box]">
          <path d="M0 4C2-30-2-52-4-72" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" />
          <path d="M-4-64C-34-60-56-76-62-104-32-104-8-92-4-64Z" fill="var(--gold)" />
          <path d="M-3-68C-6-102 14-128 50-134 50-100 32-74-3-68Z" fill="var(--gold)" />
          <path
            d="M-4-64C-22-78-40-90-58-102M-3-68C12-92 30-114 47-131"
            stroke="#fff"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          {level >= 3 && <path d="M0-34C20-30 40-38 50-56 28-60 8-54 0-34Z" fill="var(--gold)" />}
          {level >= 4 && <path d="M1-20C-18-16-36-24-44-40-24-44-6-38 1-20Z" fill="var(--gold)" />}
          {level >= 5 && (
            <g fill="#fff" stroke="var(--gold)" strokeWidth="2.5">
              <circle cx="-62" cy="-106" r="8" />
              <circle cx="50" cy="-136" r="8" />
              <circle cx="52" cy="-57" r="7" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
