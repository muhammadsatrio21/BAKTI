import Image from "next/image";

const WORDMARK_URL = "url(/assets/brand/wordmark.png)";

type WordmarkProps = { className?: string };

/**
 * Tulisan "bhakti" dari aset resmi. Gambarnya dipakai sebagai cetakan (mask),
 * sehingga bentuk huruf tetap asli dan hanya warnanya yang mengikuti tema.
 */
export function Wordmark({ className = "" }: WordmarkProps) {
  return (
    <span
      aria-hidden
      className={`block aspect-[1019/276] bg-(--wordmark) ${className}`}
      style={{
        maskImage: WORDMARK_URL,
        WebkitMaskImage: WORDMARK_URL,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
      }}
    />
  );
}

type LogoIconProps = { className?: string; alt?: string; sizes?: string };

/** Ikon resmi huruf b dan daun. */
export function LogoIcon({ className = "", alt = "", sizes = "160px" }: LogoIconProps) {
  return (
    <Image
      src="/assets/brand/logo-icon.png"
      alt={alt}
      width={501}
      height={512}
      sizes={sizes}
      loading="eager"
      className={`h-auto ${className}`}
    />
  );
}

/** Logo mendatar: ikon di kiri, tulisan di kanan. Dipakai di halaman autentikasi. */
export function BrandLogo({ size = "md" }: { size?: "md" | "lg" }) {
  const isLarge = size === "lg";
  return (
    <span role="img" aria-label="bhakti" className={`inline-flex items-center ${isLarge ? "gap-3" : "gap-2"}`}>
      <LogoIcon className={isLarge ? "w-14" : "w-10"} sizes="56px" />
      <Wordmark className={isLarge ? "w-32" : "w-[92px]"} />
    </span>
  );
}
