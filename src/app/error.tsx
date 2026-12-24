"use client";

import { RotateCw } from "lucide-react";
import { startTransition } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/Button";

/** Tampil jika halaman gagal dimuat. Rincian teknis tidak ditunjukkan kepada pengguna. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col items-center justify-center px-6 text-center">
      <BrandLogo />
      <h1 className="mt-10 font-heading text-[1.75rem] font-semibold tracking-[-0.02em]">Halaman belum bisa dimuat</h1>
      <p className="mt-3 text-muted">Periksa koneksi internetmu, lalu coba lagi. Data yang sudah tersimpan tetap aman.</p>
      <Button onClick={() => startTransition(() => retry())} className="mt-8">
        <RotateCw aria-hidden size={18} />
        Coba lagi
      </Button>
    </main>
  );
}
