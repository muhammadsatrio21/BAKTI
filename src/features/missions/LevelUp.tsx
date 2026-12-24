"use client";

import { useEffect, useRef, useState } from "react";
import { Medal } from "@/components/brand/Medal";
import { Button } from "@/components/ui/Button";

/**
 * Ucapan singkat saat level bertambah selama halaman ini terbuka.
 * Membuka ulang halaman tidak memunculkannya lagi.
 */
export function LevelUp({ level, name }: { level: number; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [seen, setSeen] = useState(level);
  const [isOpen, setIsOpen] = useState(false);

  if (level !== seen) {
    setSeen(level);
    setIsOpen(level > seen);
  }

  useEffect(() => {
    if (isOpen && !dialog.current?.open) dialog.current?.showModal();
  }, [isOpen]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="naik-level"
      onClose={() => setIsOpen(false)}
      className="level-dialog m-auto w-[calc(100%-2rem)] max-w-sm rounded-hero border border-line bg-surface p-7 text-center text-ink shadow-soft"
    >
      {isOpen && <Medal isEarned className="mx-auto w-32 animate-medal" />}
      <p className="mt-5 text-muted">Level {level}</p>
      <h2 id="naik-level" className="font-heading text-2xl leading-tight font-bold tracking-[-0.02em]">
        {name}
      </h2>
      <p className="mt-3 text-[0.9375rem] text-muted">
        Terima kasih sudah terus berbuat baik. Level menandai kegiatanmu di BHAKTI, bukan ukuran baktimu.
      </p>
      <Button className="mt-6" onClick={() => dialog.current?.close()}>
        Lanjutkan
      </Button>
    </dialog>
  );
}
