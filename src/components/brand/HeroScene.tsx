import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

type HeroSceneProps = {
  image: StaticImageData;
  children: ReactNode;
  className?: string;
  /** Batas lebar gambar, supaya tidak menutupi teks. */
  imageWidth?: string;
};

/** Kartu hijau tua dengan ilustrasi di kanan. Tepi kiri gambar memudar agar menyatu dengan kartu. */
export function HeroScene({ image, children, className = "", imageWidth = "max-w-[56%]" }: HeroSceneProps) {
  return (
    <section
      className={`relative isolate flex min-h-56 items-center overflow-hidden rounded-hero bg-linear-to-b from-scene-from to-scene-to p-5 text-on-hero shadow-card sm:min-h-64 sm:p-7 ${className}`}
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
