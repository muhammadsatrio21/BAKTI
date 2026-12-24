"use client";

import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { LogoIcon, Wordmark } from "./BrandLogo";
import { KhatamStar, MihrabArch } from "./IslamicOrnament";

/** Batas menunggu server sebelum menampilkan pesan gangguan. */
const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Lama minimal splash screen tampil, sejak halaman aktif. Pemeriksaan sesi
 * berjalan di waktu yang sama, jadi durasinya tidak saling ditambahkan.
 */
const MIN_VISIBLE_MS = 2_500;

type Phase = "checking" | "leaving" | "error";

export function SplashScreen() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  const [attempt, setAttempt] = useState(0);
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    let isActive = true;
    // Dicatat sekali saja, supaya "Coba lagi" tidak menunggu dari awal.
    shownAt.current ??= performance.now();
    const visibleUntil = shownAt.current + MIN_VISIBLE_MS;

    async function checkSession() {
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store",
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!response.ok) throw new Error("Pemeriksaan sesi gagal");
        const { destination } = (await response.json()) as { destination: string };
        if (!isActive) return;

        // Halaman tujuan disiapkan selama splash masih tampil.
        router.prefetch(destination);
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, visibleUntil - performance.now())));
        if (!isActive) return;

        setPhase("leaving");
        router.replace(destination);
      } catch {
        if (isActive) setPhase("error");
      }
    }

    checkSession();
    return () => {
      isActive = false;
    };
  }, [attempt, router]);

  function retry() {
    setPhase("checking");
    setAttempt((current) => current + 1);
  }

  return (
    <main
      className={`relative isolate grid min-h-dvh grid-rows-[1fr_auto_1fr] justify-items-center overflow-hidden px-6 transition-opacity duration-300 ${
        phase === "leaving" ? "opacity-0" : ""
      }`}
    >
      <SplashOrnaments />

      {/* Baris tengah: logo selalu tepat di tengah layar. */}
      <h1 className="row-start-2 flex flex-col items-center pt-6">
        <span className="sr-only">bhakti</span>
        <LogoIcon className="w-[clamp(112px,30vw,144px)] animate-logo-in short:w-24" />
        <Wordmark className="mt-2 w-[clamp(130px,35vw,168px)] animate-fade-in [animation-delay:150ms] short:w-[112px]" />
      </h1>

      <div className="row-start-3 pt-7 pb-8 text-center short:pt-4">
        {phase === "error" ? (
          <div role="alert" className="max-w-xs animate-fade-in">
            <p className="font-heading text-lg font-semibold">Belum bisa terhubung</p>
            <p className="mt-1 text-muted">Periksa koneksi internetmu, lalu coba lagi.</p>
            <Button onClick={retry} className="mt-5">
              <RotateCw aria-hidden size={18} />
              Coba lagi
            </Button>
          </div>
        ) : (
          // Muncul setelah logo dan tulisan selesai tampil.
          <div role="status" className="animate-fade-in text-link [animation-delay:500ms]">
            <LoadingIndicator size={28} />
            <p className="mt-3 text-sm text-muted short:sr-only">Menyiapkan BHAKTI</p>
          </div>
        )}

        <noscript>
          <a href="/login" className="mt-6 font-semibold text-link underline">
            Buka halaman masuk
          </a>
        </noscript>
      </div>
    </main>
  );
}

function SplashOrnaments() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {/* Bentuk organik Sage Green di dua sudut layar. */}
      <div className="absolute -top-[22vmin] -left-[26vmin] size-[62vmin] rounded-[46%_54%_58%_42%/52%_44%_56%_48%] bg-linear-to-br from-sage/45 to-sage/5" />
      <div className="absolute -right-[24vmin] -bottom-[26vmin] size-[58vmin] rounded-[56%_44%_42%_58%/46%_54%_46%_54%] bg-linear-to-tl from-sage/40 to-sage/5" />

      <MihrabArch className="absolute bottom-0 left-1/2 w-[min(88vw,560px,95dvh)] -translate-x-1/2" />
      <KhatamStar className="absolute bottom-[max(6dvh,28px)] left-1/2 size-6 -translate-x-1/2" />
    </div>
  );
}
