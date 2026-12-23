import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SageCircles } from "@/components/auth/AuthBackground";
import { BotanicalSprig } from "@/components/brand/BotanicalSprig";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { GoldSparkle } from "@/components/brand/IslamicOrnament";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  /** Tautan kembali untuk halaman rincian. */
  back?: { href: string; label: string };
  /** Elemen di kanan atas, misalnya avatar. */
  action?: ReactNode;
};

/** Bagian atas setiap halaman, dengan ornamen botanical seperti gambar referensi. */
export function PageHeader({ title, subtitle, back, action }: PageHeaderProps) {
  return (
    <header className="pt-[max(20px,env(safe-area-inset-top))] pb-6 sm:pt-8">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 overflow-hidden">
        <SageCircles className="w-full max-w-3xl opacity-70 sm:ml-auto" />
        <GoldSparkle className="absolute top-8 left-1/2 size-4 sm:hidden" />
        {/* Di layar lebar tempat ranting dipakai oleh avatar. */}
        <BotanicalSprig className={`absolute top-20 -right-px w-[clamp(60px,20vw,96px)] sm:top-6 sm:w-32 ${action ? "sm:hidden" : ""}`} />
      </div>

      <div className="flex min-h-11 items-center justify-between sm:absolute sm:top-8 sm:right-8 lg:right-10">
        <span className="sm:hidden">
          <BrandLogo />
        </span>
        {action}
      </div>

      {back && (
        <Link
          href={back.href}
          className="mt-4 -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 font-semibold text-link underline-offset-4 hover:underline sm:mt-0"
        >
          <ArrowLeft aria-hidden size={19} />
          {back.label}
        </Link>
      )}
      <h1
        className={`max-w-[88%] sm:max-w-[80%] font-heading text-[28px] leading-[1.18] font-semibold tracking-[-0.02em] text-balance break-words sm:text-[34px] ${back ? "mt-1" : "mt-6 sm:mt-0"}`}
      >
        {title}
      </h1>
      {subtitle && <p className="mt-1.5 max-w-[80%] text-[17px] leading-relaxed text-muted">{subtitle}</p>}
    </header>
  );
}
