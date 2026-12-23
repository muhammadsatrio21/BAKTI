import { BotanicalSprig } from "@/components/brand/BotanicalSprig";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { KhatamStar, MihrabArch } from "@/components/brand/IslamicOrnament";
import { SageCircles } from "./AuthBackground";

/** Panel merek di sisi kiri, hanya untuk layar desktop (1024px ke atas). */
export function AuthBrandPanel() {
  return (
    <aside
      aria-label="Tentang BHAKTI"
      className="sticky top-0 isolate hidden h-dvh flex-col justify-between overflow-hidden bg-linear-to-b from-(--panel-from) to-(--panel-to) p-[clamp(32px,4vw,64px)] lg:flex"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <SageCircles className="absolute top-0 left-0 w-[130%]" />
        <MihrabArch className="absolute -bottom-px left-1/2 w-[118%] -translate-x-1/2" />
        <BotanicalSprig variant="tall" className="absolute -right-[4%] -bottom-6 w-[46%] max-w-[380px]" />
      </div>

      <BrandLogo size="lg" />

      <div className="max-w-[60%]">
        <KhatamStar className="mb-6 size-8" />
        <p className="font-heading text-[clamp(30px,3vw,46px)] leading-[1.18] font-semibold tracking-[-0.02em] text-balance">
          Dari Kebiasaan Menjadi Karakter
        </p>
      </div>
    </aside>
  );
}
