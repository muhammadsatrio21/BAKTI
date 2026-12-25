import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <BrandLogo />
      <h1 className="mt-10 font-heading text-[1.875rem] font-semibold tracking-[-0.02em]">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-muted">Alamatnya mungkin salah atau halamannya sudah dipindah.</p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-13.5 items-center rounded-button bg-action px-6 font-heading font-semibold text-on-action hover:bg-action-hover"
      >
        Buka halaman utama
      </Link>
    </main>
  );
}
