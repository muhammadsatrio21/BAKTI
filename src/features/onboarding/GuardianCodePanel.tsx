"use client";

import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { createGuardianCode } from "@/features/family/actions";
import { tryAction } from "@/lib/tryAction";

type GuardianCodePanelProps = {
  /** Kode yang masih berlaku, sudah diformat, atau `null`. */
  code: string | null;
  expiresLabel: string | null;
};

/** Layar tunggu untuk pengguna di bawah 18 tahun yang belum disetujui wali. */
export function GuardianCodePanel({ code, expiresLabel }: GuardianCodePanelProps) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [hasChecked, setHasChecked] = useState(false);
  const [isCreating, startCreating] = useTransition();
  const [isChecking, startChecking] = useTransition();

  // Periksa ulang saat anak kembali ke halaman ini, misalnya setelah wali menyetujui.
  useEffect(() => {
    const refresh = () => router.refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [router]);

  function create() {
    startCreating(async () => setError((await tryAction(createGuardianCode)).error));
  }

  function check() {
    startChecking(() => router.refresh());
    setHasChecked(true);
  }

  return (
    <>
      <AuthHeader title="Ajak orang tua atau wali" subtitle="Akunmu aktif setelah mereka menyetujui." />

      {code ? (
        <div className="rounded-hero border border-line bg-surface p-6 text-center shadow-card">
          <p className="text-sm font-semibold text-muted">Kode untuk wali</p>
          <p className="mt-2 font-heading text-[clamp(28px,9vw,38px)] font-bold tracking-[0.08em] select-all">{code}</p>
          <p className="mt-2 text-sm text-muted">Berlaku sampai {expiresLabel}. Hanya bisa dipakai sekali.</p>
        </div>
      ) : (
        <Button onClick={create} isLoading={isCreating} loadingText="Membuat kode">
          Buat kode untuk wali
        </Button>
      )}

      <ol className="mt-6 list-decimal space-y-2 pl-5 marker:font-bold marker:text-link">
        <li>Tunjukkan kode ini langsung kepada orang tua atau walimu. Jangan kirim ke orang lain.</li>
        <li>Mereka masuk ke bhakti dengan akun sendiri, lalu membuka menu Keluarga.</li>
        <li>Mereka memasukkan kode dan menyetujui.</li>
      </ol>

      <div className="mt-6 space-y-4">
        {error && <FormAlert tone="error">{error}</FormAlert>}
        {code && (
          <>
            {hasChecked && !isChecking && <FormAlert tone="notice">Persetujuan belum diterima.</FormAlert>}
            <Button onClick={check} isLoading={isChecking} loadingText="Memeriksa">
              <RotateCw aria-hidden size={18} />
              Periksa persetujuan
            </Button>
            <Button variant="secondary" onClick={create} isLoading={isCreating} loadingText="Membuat kode">
              Buat kode baru
            </Button>
          </>
        )}
      </div>
    </>
  );
}
