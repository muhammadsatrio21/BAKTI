import { useId } from "react";

type LeafProps = { d: string; vein: string; fill: string };

function Leaf({ d, vein, fill }: LeafProps) {
  return (
    <>
      <path d={d} fill={fill} />
      <path d={vein} fill="none" stroke="var(--leaf-to)" strokeWidth="0.8" strokeOpacity="0.7" />
    </>
  );
}

type BotanicalSprigProps = {
  /** "small" = ranting tiga daun di mobile, "tall" = ranting panjang di panel desktop. */
  variant?: "small" | "tall";
  className?: string;
};

export function BotanicalSprig({ variant = "small", className = "" }: BotanicalSprigProps) {
  // Setiap gradien SVG butuh id unik agar tidak tertukar dengan ornamen lain.
  const id = useId();
  const fill = `url(#${id})`;

  const gradient = (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="var(--leaf-from)" />
        <stop offset="1" stopColor="var(--leaf-to)" />
      </linearGradient>
    </defs>
  );

  if (variant === "tall") {
    // Satu bentuk daun dipakai berulang dengan posisi, sudut, dan ukuran berbeda.
    const leaves = [
      { x: 150, y: 470, angle: -62, scale: 1.1 },
      { x: 158, y: 400, angle: 48, scale: 1.2 },
      { x: 160, y: 330, angle: -54, scale: 1.25 },
      { x: 158, y: 262, angle: 52, scale: 1.15 },
      { x: 150, y: 196, angle: -46, scale: 1.05 },
      { x: 138, y: 138, angle: 50, scale: 0.9 },
      { x: 118, y: 84, angle: -14, scale: 0.85 },
    ];
    return (
      <svg aria-hidden viewBox="0 0 320 560" className={className}>
        {gradient}
        <path
          d="M128 560C168 440 174 260 118 84"
          fill="none"
          stroke="var(--leaf-to)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {leaves.map(({ x, y, angle, scale }) => (
          <g key={y} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
            <Leaf d="M0 0C-28-18-34-58 0-104 32-62 28-20 0 0Z" vein="M0 0C-3-34-2-64 0-92" fill={fill} />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg aria-hidden viewBox="0 0 164 182" className={className}>
      {gradient}
      <path
        d="M162 180C146 146 122 110 86 95M118 116C113 104 109 90 106 77"
        fill="none"
        stroke="var(--leaf-to)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Leaf d="M106 77C82 62 72 34 76 0 104 14 116 46 106 77Z" vein="M106 77C101 50 91 26 78 6" fill={fill} />
      <Leaf d="M82 91C46 90 18 74 3 38 38 36 72 52 82 91Z" vein="M82 91C58 74 34 56 8 41" fill={fill} />
      <Leaf d="M88 95C56 84 14 94 0 138 34 132 68 124 88 95Z" vein="M88 95C58 102 30 116 4 135" fill={fill} />
    </svg>
  );
}
