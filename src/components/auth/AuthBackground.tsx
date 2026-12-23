import { useId } from "react";
import { BotanicalSprig } from "@/components/brand/BotanicalSprig";
import { GoldSparkle } from "@/components/brand/IslamicOrnament";

/** Lingkaran Soft Sage yang bertumpuk dan memudar ke bawah, mengikuti desain referensi. */
export function SageCircles({ className = "" }: { className?: string }) {
  const id = useId();
  const sageFade = `${id}-sage`;
  const softFade = `${id}-soft`;
  const paperFade = `${id}-paper`;

  return (
    <svg aria-hidden viewBox="0 0 636 330" className={className}>
      <defs>
        <linearGradient id={sageFade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sage-wash)" stopOpacity="0.62" />
          <stop offset="0.48" stopColor="var(--sage-wash)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={softFade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sage-wash)" stopOpacity="0.36" />
          <stop offset="0.42" stopColor="var(--sage-wash)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={paperFade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--bg)" stopOpacity="0.8" />
          <stop offset="0.5" stopColor="var(--bg)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="318" cy="290" r="336" fill={`url(#${softFade})`} />
      <circle cx="430" cy="352" r="332" fill={`url(#${paperFade})`} />
      <circle cx="168" cy="282" r="188" fill={`url(#${sageFade})`} />
      <circle cx="498" cy="268" r="124" fill={`url(#${softFade})`} />
    </svg>
  );
}

/** Latar mobile dan tablet. Desktop memakai AuthBrandPanel. */
export function AuthBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden lg:hidden">
      <SageCircles className="w-full" />
      <GoldSparkle className="absolute top-[clamp(28px,8dvh,72px)] left-1/2 size-5 -translate-x-1/2 short:top-5 short:size-4" />
      <BotanicalSprig className="absolute top-[11%] -right-px w-[clamp(76px,25%,190px)]" />
    </div>
  );
}
