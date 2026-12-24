import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SageCircles } from "@/components/auth/AuthBackground";
import { BotanicalSprig } from "@/components/brand/BotanicalSprig";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { GoldSparkle } from "@/components/brand/IslamicOrnament";
import { HeaderActions } from "./HeaderActions";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  /** Tautan kembali untuk halaman rincian. */
  back?: { href: string; label: string };
  /** Judul sejajar dengan isi selebar `max-w-reading`, untuk halaman bacaan dan formulir. */
  isNarrow?: boolean;
  /** Gambar di kanan judul, menggantikan ranting daun. */
  art?: ReactNode;
};

/** Judul yang lebih panjang dari ini memakai lebar penuh di HP, jadi rantingnya tidak ditampilkan. */
const MAX_TITLE_WITH_SPRIG = 24;

/** Bagian atas setiap halaman. Ornamennya hanya di HP; di layar lebar latarnya dibiarkan bersih. */
export function PageHeader({ title, subtitle, back, isNarrow = false, art }: PageHeaderProps) {
  const hasSprig = !art && title.length <= MAX_TITLE_WITH_SPRIG;

  return (
    <header className="pt-[max(20px,env(safe-area-inset-top))] pb-6 md:pt-8 md:pb-7">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 overflow-hidden md:hidden">
        <SageCircles className="w-full opacity-70" />
        {!art && <GoldSparkle className="absolute top-8 left-1/2 size-4 max-[359px]:hidden" />}
        {hasSprig && (
          <BotanicalSprig className={`absolute -right-px w-[clamp(60px,20vw,96px)] ${back ? "top-17" : "top-20"}`} />
        )}
      </div>

      {/* Mulai dari tablet, lonceng dan avatar menempel di kanan atas, segaris dengan tepi isi halaman. */}
      <div className="md:pointer-events-none md:absolute md:inset-x-0 md:top-7 md:px-(--gutter)">
        <div className="mx-auto flex min-h-11 max-w-page items-center justify-between md:justify-end">
          <span className="md:hidden">
            <BrandLogo />
          </span>
          <div className="md:pointer-events-auto">
            <HeaderActions />
          </div>
        </div>
      </div>

      <div className={`md:pr-32 ${isNarrow ? "mx-auto max-w-reading" : ""} ${art ? "flex items-end gap-3" : ""}`}>
        <div className="min-w-0 flex-1">
          {back && (
            <Link
              href={back.href}
              className="group mt-4 -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 font-semibold text-link underline-offset-4 hover:underline md:-mt-2"
            >
              <ArrowLeft
                aria-hidden
                size={19}
                className="transition-transform duration-200 group-hover:-translate-x-0.5"
              />
              {back.label}
            </Link>
          )}
          <h1
            className={`font-heading leading-[1.18] font-semibold tracking-[-0.02em] break-words md:text-[2.125rem] xl:text-[2.375rem] ${art ? "text-[clamp(1rem,5.8vw,1.75rem)]" : "text-[clamp(1.2rem,7vw,1.75rem)]"} ${
              hasSprig ? "max-w-[84%] md:max-w-none" : ""
            } ${back ? "mt-1" : "mt-6 md:mt-0"}`}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className={`mt-1.5 text-[1.0625rem] leading-relaxed text-muted md:max-w-none ${art ? "" : "max-w-[84%]"}`}
            >
              {subtitle}
            </p>
          )}
        </div>
        {art && <div className="-mb-6 w-[31%] max-w-44 shrink-0 animate-fade-in md:-mb-4 md:w-40">{art}</div>}
      </div>
    </header>
  );
}
