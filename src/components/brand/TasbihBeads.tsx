const BEADS = 22;
const RADIUS = 40;

/** Untaian tasbih dengan rumbai emas. */
export function TasbihBeads({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 104 132" fill="none" className={className}>
      <circle cx="52" cy="48" r={RADIUS} stroke="var(--link)" strokeOpacity="0.35" strokeWidth="1.5" />
      {Array.from({ length: BEADS }, (_, index) => (
        <ellipse
          key={index}
          cx="52"
          cy={48 - RADIUS}
          rx="4.6"
          ry="3.8"
          fill="var(--link)"
          transform={`rotate(${(360 / BEADS) * (index + 0.5)} 52 48)`}
        />
      ))}
      <circle cx="52" cy="92" r="5.5" fill="var(--gold)" />
      <path
        d="M52 97v7M46 104h12l4 24c-6 3-14 3-20 0Z"
        fill="var(--gold)"
        stroke="var(--gold)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
