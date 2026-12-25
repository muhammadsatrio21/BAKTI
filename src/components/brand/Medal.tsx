/** Tepi bergelombang 16 lekuk, dihitung sekali. */
const EDGE = (() => {
  const points = Array.from({ length: 32 }, (_, index) => {
    const angle = (index * Math.PI) / 16;
    const radius = index % 2 === 0 ? 47 : 42.5;
    return [50 + radius * Math.sin(angle), 50 - radius * Math.cos(angle)].map((value) => value.toFixed(2));
  });
  const middle = (from: string[], to: string[]) =>
    from.map((value, index) => ((Number(value) + Number(to[index])) / 2).toFixed(2)).join(" ");
  return `M${middle(points[31], points[0])}${points
    .map((point, index) => `Q${point.join(" ")} ${middle(point, points[(index + 1) % 32])}`)
    .join("")}Z`;
})();

/** Lencana dengan tunas di atas bukit. Yang belum diraih tampil pucat, tidak disembunyikan. */
export function Medal({ isEarned, className = "" }: { isEarned: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className={className}>
      <path d={EDGE} fill={isEarned ? "var(--gold)" : "var(--sage-wash)"} fillOpacity={isEarned ? 1 : 0.6} />
      <circle cx="50" cy="50" r="36" fill="var(--surface)" />
      <circle cx="50" cy="50" r="32.5" fill="var(--primary-soft)" />
      <path d="M19.300 60.500c18 2 34-9 62-1.500a32.500 32.500 0 0 1-62 1.500Z" fill="var(--sage-wash)" />
      <g fill={isEarned ? "var(--gold)" : "var(--link)"} fillOpacity={isEarned ? 1 : 0.55}>
        <path d="M49 67c1-9 0-15-1-20h3c1 6 1 12 .5 20Z" />
        <path d="M48.500 50C37 51 30 45 28 35c11 0 19 5 20.500 15ZM50.500 48C49 37 56 29 70 27c0 12-7 20-19.500 21Z" />
      </g>
    </svg>
  );
}
