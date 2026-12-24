import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

type HeroSceneProps = {
  image: StaticImageData;
  children: ReactNode;
  /** "tall" untuk ilustrasi yang tinggi, dengan teks di bagian atas kartu. */
  size?: "normal" | "tall";
  /** Batas lebar gambar, supaya tidak menutupi teks. */
  imageWidth?: string;
};

/**
 * Kartu hijau tua dengan ilustrasi di kanan. Tepi kiri gambar memudar agar menyatu dengan kartu.
 * Kartu ini adalah `@container`, jadi ukuran teks di dalamnya mengikuti lebar kartu, bukan lebar layar.
 */
export function HeroScene({ image, children, size = "normal", imageWidth = "max-w-[56%]" }: HeroSceneProps) {
  return (
    <section
      className={`@container relative isolate flex overflow-hidden rounded-hero ring-1 ring-hero-border bg-linear-to-b from-scene-from to-scene-to p-5 text-on-hero shadow-card md:p-7 lg:p-5 xl:p-7 ${
        size === "tall" ? "min-h-72 items-start md:min-h-80" : "min-h-56 items-center md:min-h-64"
      }`}
    >
      <Image
        src={image}
        alt=""
        loading="eager"
        sizes="(min-width: 640px) 240px, 200px"
        className={`absolute right-0 bottom-0 -z-10 h-full w-auto mask-l-from-75% object-cover object-right-bottom ${imageWidth}`}
      />
      <div className="max-w-[54%]">{children}</div>
    </section>
  );
}

/** Label krem di atas kartu hijau, misalnya "325 XP". */
export function HeroPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-4 py-1.5 font-heading font-semibold whitespace-nowrap text-on-gold">
      {children}
    </span>
  );
}
