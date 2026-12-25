import Image from "next/image";

/** Gambar produk yang dipotong dari poster asli. */
export function ProductImage({ src, className = "size-20" }: { src: string | null; className?: string }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-input bg-surface-2 ${className}`}>
      {src && <Image src={src} alt="" fill sizes="(min-width: 640px) 144px, 112px" className="object-cover" />}
    </span>
  );
}
