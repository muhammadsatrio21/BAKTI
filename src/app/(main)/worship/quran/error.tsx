"use client";

import { RotateCw } from "lucide-react";
import { startTransition } from "react";
import { Button } from "@/components/ui/Button";

export default function QuranError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto max-w-[440px] py-24 text-center">
      <h1 className="font-heading text-[1.75rem] leading-tight font-semibold tracking-[-0.02em]">
        Al-Qur’an belum berhasil dimuat
      </h1>
      <p className="mt-3 text-muted">Periksa koneksi internetmu, lalu coba lagi. Penanda dan posisi bacaanmu tetap aman.</p>
      <Button onClick={() => startTransition(() => retry())} className="mt-8">
        <RotateCw aria-hidden size={18} />
        Coba lagi
      </Button>
    </div>
  );
}
