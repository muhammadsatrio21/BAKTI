import type { ReactNode } from "react";
import type { SceneId } from "./stories";

const GOLD = "var(--gold)";
const CREAM = "#f1e7d2";
const SAGE = "#a8bfa9";
const LEAF = "#6f8f7a";
const DARK = "#24402f";

/** Bukit di depan, tempat benda utamanya berdiri. */
const HILLS = (
  <>
    <path d="M0 150c60-26 110-24 170-8s100 8 150-14v72H0Z" fill={LEAF} fillOpacity="0.55" />
    <path d="M0 172c80-22 150-18 210-8 44 8 80 2 110-8v44H0Z" fill={LEAF} />
  </>
);

const PALM = (
  <>
    <path d="M0 0c4-24 4-44-2-66" stroke={CREAM} strokeWidth="5" strokeLinecap="round" fill="none" />
    <path
      d="M-2-66c-14-14-32-12-42 2 16-6 30-6 42-2ZM-2-66c-8-18-26-24-40-16 18 0 32 6 40 16ZM-2-66c4-18 20-28 36-22-16 4-28 12-36 22ZM-2-66c16-10 34-6 42 10-14-8-28-12-42-10ZM-2-66c12 0 24 10 24 26-6-12-14-20-24-26Z"
      fill={SAGE}
    />
  </>
);

/** Hanya tempat dan benda. Tokoh tidak digambar, apalagi para nabi. */
const SCENES: Record<SceneId, ReactNode> = {
  sumur: (
    <>
      <g fill={GOLD}>
        {[
          [40, 40],
          [72, 22],
          [104, 48],
          [138, 26],
          [172, 44],
          [28, 78],
          [66, 66],
          [122, 74],
          [158, 72],
          [196, 20],
          [92, 88],
        ].map(([x, y]) => (
          <path
            key={`${x}`}
            d={`M${x} ${y - 5}l1.6 3.4L${x + 5} ${y}l-3.4 1.6L${x} ${y + 5}l-1.6-3.4L${x - 5} ${y}l3.4-1.6Z`}
          />
        ))}
      </g>
      {HILLS}
      <path d="M196 168v-52M264 168v-52" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
      <path d="M186 118l44-26 44 26Z" fill={GOLD} />
      <path d="M230 106v30" stroke={CREAM} strokeWidth="2" />
      <path d="M223 136h14l-2 12h-10Z" fill={CREAM} />
      <path d="M190 150h80v28c0 6-18 10-40 10s-40-4-40-10Z" fill={SAGE} />
      <ellipse cx="230" cy="150" rx="40" ry="8" fill={DARK} />
      <path d="M192 166h34M234 172h34M206 180h34" stroke={LEAF} strokeWidth="2" />
    </>
  ),
  semut: (
    <>
      <circle cx="262" cy="46" r="20" fill={GOLD} />
      {HILLS}
      <path d="M170 176c10-30 26-52 46-52s38 22 50 52Z" fill={CREAM} />
      <path d="M206 176c0-12 4-20 10-20s10 8 10 20Z" fill={DARK} />
      <g fill={DARK}>
        {[
          [44, 168],
          [78, 164],
          [112, 165],
          [146, 170],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <ellipse cx="-7" cy="0" rx="6" ry="4.5" />
            <circle cx="1" cy="-1" r="3" />
            <circle cx="7" cy="-3" r="3.6" />
            <path d="M-6 3l-4 6M1 1l0 8M3 1l5 7M9-6l5-5M7-6l1-7" stroke={DARK} strokeWidth="1.4" fill="none" />
          </g>
        ))}
      </g>
      <path d="M30 172C32 130 36 112 52 92c4 30-4 56-22 80Z" fill={SAGE} />
    </>
  ),
  oasis: (
    <>
      <circle cx="80" cy="52" r="20" fill={GOLD} />
      {HILLS}
      <ellipse cx="170" cy="178" rx="78" ry="11" fill={CREAM} fillOpacity="0.85" />
      <path d="M120 178h46M150 183h56" stroke={LEAF} strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(176 172) scale(1.5)">{PALM}</g>
      <g transform="translate(236 176)">{PALM}</g>
      <g transform="translate(58 176) scale(0.85)">{PALM}</g>
    </>
  ),
  jalan: (
    <>
      <circle cx="236" cy="58" r="22" fill={GOLD} />
      <path d="M0 146l56-46 44 34 52-56 66 60 42-30 60 40v52H0Z" fill={SAGE} fillOpacity="0.45" />
      {HILLS}
      <path d="M128 200c8-18 60-20 56-34-2-10-26-10-20-22h6c-2 10 34 10 36 24 2 16-24 16-20 32Z" fill={CREAM} />
      <g transform="translate(62 174)">{PALM}</g>
      <path
        d="M258 172v-30M258 146h26l6 6-6 6h-26Z"
        stroke={CREAM}
        strokeWidth="3"
        fill={GOLD}
        strokeLinejoin="round"
      />
    </>
  ),
  fajar: (
    <>
      <g stroke={GOLD} strokeWidth="3" strokeLinecap="round">
        <path d="M160 74V54M122 88l-12-16M198 88l12-16M98 116l-18-8M222 116l18-8" />
      </g>
      <circle cx="160" cy="132" r="42" fill={GOLD} />
      {HILLS}
      <path d="M232 176v-34h52v34Z" fill={CREAM} />
      <path d="M224 144l34-24 34 24Z" fill={SAGE} />
      <path d="M252 176v-20h13v20Z" fill={DARK} />
      <path d="M52 176c0-18-2-28-4-36" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
      <circle cx="46" cy="124" r="24" fill={SAGE} />
    </>
  ),
  sungai: (
    <>
      <circle cx="70" cy="48" r="18" fill={GOLD} />
      {HILLS}
      <path d="M0 176c60-18 110 6 170-4s100-14 150-4v32H0Z" fill={CREAM} fillOpacity="0.9" />
      <path
        d="M20 186c20-6 34 4 54-2M96 192c20-6 34 4 54-2M226 190c20-6 34 4 54-2"
        stroke={LEAF}
        strokeWidth="2"
        fill="none"
      />
      <path d="M150 158h64c0 16-10 24-32 24s-32-8-32-24Z" fill={GOLD} />
      <path d="M150 158c2-18 16-26 34-26 8 0 14 2 20 6-14 2-22 10-24 20Z" fill="#c49f5c" />
      <path d="M156 166h52M162 174h40" stroke="#a5813f" strokeWidth="1.6" />
      <g stroke={SAGE} strokeWidth="4" strokeLinecap="round">
        <path d="M264 178c0-30 2-46 8-62M278 178c0-22 4-36 10-46M250 178c0-20-2-32-8-42M30 178c0-24 2-36 8-50M44 178c0-16 2-26 8-36" />
      </g>
      <g fill={GOLD}>
        <ellipse cx="273" cy="110" rx="4" ry="11" />
        <ellipse cx="290" cy="126" rx="3.5" ry="9" />
        <ellipse cx="240" cy="130" rx="3.5" ry="9" />
        <ellipse cx="39" cy="122" rx="3.5" ry="9" />
      </g>
    </>
  ),
  kakbah: (
    <>
      <path d="M250 40a18 18 0 1 0 8 28 21 21 0 0 1-8-28Z" fill={GOLD} />
      <path d="M0 150l60-40 50 30 60-52 70 54 40-24 40 22v50H0Z" fill={SAGE} fillOpacity="0.4" />
      {HILLS}
      <path d="M112 84l62-12 40 14v84l-40 14-62-14Z" fill={DARK} />
      <path d="M174 72l40 14v84l-40 14Z" fill="#1b2a22" />
      <path d="M112 100l62-10 40 12v10l-40-12-62 10Z" fill={GOLD} />
      <path d="M132 178v-36l18-3v41Z" fill={GOLD} fillOpacity="0.8" />
      <g fill={CREAM}>
        <path d="M58 172h26v14H58ZM88 176h22v12H88ZM68 160h24v12H68Z" />
      </g>
    </>
  ),
  lampu: (
    <>
      <path
        d="M96 200V96c0-22 14-34 34-44 12-6 22-12 30-22 8 10 18 16 30 22 20 10 34 22 34 44v104Z"
        fill="#fff"
        fillOpacity="0.07"
        stroke={GOLD}
        strokeWidth="2.5"
      />
      <circle cx="160" cy="108" r="46" fill={GOLD} fillOpacity="0.18" />
      <path d="M160 32v36" stroke={GOLD} strokeWidth="2.5" />
      <path d="M146 78c0-8 6-12 14-12s14 4 14 12Z" fill={GOLD} />
      <path d="M142 78h36l8 40-10 18h-32l-10-18Z" fill={CREAM} />
      <path d="M160 92c8 10 10 16 10 21a10 10 0 0 1-20 0c0-5 2-11 10-21Z" fill={GOLD} />
      <path d="M146 136h28l-4 10h-20Z" fill={GOLD} />
      <path d="M0 176h320v24H0Z" fill={LEAF} />
      <path d="M40 176c0-14 12-20 26-20s26 6 26 20Z" fill={CREAM} />
      <path d="M36 176h60" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
      <path d="M232 176v-12c0-8 6-10 6-18h16c0 8 6 10 6 18v12Z" fill={SAGE} />
    </>
  ),
  gua: (
    <>
      <path d="M258 34a16 16 0 1 0 7 25 19 19 0 0 1-7-25Z" fill={GOLD} />
      <path d="M20 200c4-60 40-124 120-134 86-10 132 50 142 134Z" fill={SAGE} fillOpacity="0.75" />
      <path d="M92 200c0-52 24-86 60-86s60 34 60 86Z" fill={DARK} />
      <path d="M92 200c0-52 24-86 60-86 6 0 12 1 17 3-26 16-37 44-37 83Z" fill={GOLD} />
      <path d="M132 200c0-40 14-72 48-78 28-4 48 22 48 50 0 12-4 22-10 28Z" fill={LEAF} />
      <path
        d="M160 148c8-8 20-10 28-4M172 176c10-6 22-6 30 2"
        stroke={SAGE}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M0 190c60-10 90 0 140 2s120-8 180-2v10H0Z" fill={LEAF} />
    </>
  ),
};

/** Ilustrasi suasana sebuah kisah, di atas latar hijau tua yang sama di mode terang dan gelap. */
export function StoryScene({ scene, className = "" }: { scene: SceneId; className?: string }) {
  return (
    <span aria-hidden className={`block overflow-hidden ring-1 ring-hero-border bg-linear-to-b from-scene-from to-scene-to ${className}`}>
      <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMax slice" fill="none" className="block size-full">
        {SCENES[scene]}
      </svg>
    </span>
  );
}
