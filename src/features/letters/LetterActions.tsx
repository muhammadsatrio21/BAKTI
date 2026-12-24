"use client";

import { Check, Copy, Download, Printer, Share2 } from "lucide-react";
import { useState, useSyncExternalStore, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { finishLetter } from "./actions";

type LetterActionsProps = { id: string; title: string; text: string; isDraft: boolean };

const noop = () => () => {};
const ACTION =
  "flex min-h-13 w-full items-center gap-3 rounded-input px-3 text-left font-semibold text-link transition-colors hover:bg-surface-2";

/** Semua cara mengeluarkan surat dari BHAKTI. Tidak ada yang berjalan sebelum pengguna menekannya. */
export function LetterActions({ id, title, text, isDraft }: LetterActionsProps) {
  const canShare = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false,
  );
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  async function share() {
    try {
      await navigator.share({ title, text });
    } catch (reason) {
      // Pengguna menutup menu berbagi. Itu bukan kesalahan.
      if (!(reason instanceof DOMException && reason.name === "AbortError")) setError("Surat belum bisa dibagikan.");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
    } catch {
      setError("Teks belum bisa disalin. Coba unduh sebagai teks.");
    }
  }

  return (
    <div className="space-y-4">
      {isDraft && (
        <Button
          isLoading={isPending}
          onClick={() => startTransition(async () => setError((await finishLetter(id)).error))}
        >
          Simpan sebagai surat selesai
        </Button>
      )}
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <ul className="space-y-1">
        {canShare && (
          <li>
            <button type="button" onClick={share} className={ACTION}>
              <Share2 aria-hidden size={20} /> Bagikan lewat aplikasi lain
            </button>
          </li>
        )}
        <li>
          <button type="button" onClick={copy} className={ACTION}>
            {isCopied ? <Check aria-hidden size={20} className="animate-pop" /> : <Copy aria-hidden size={20} />}
            <span role="status">{isCopied ? "Teks tersalin" : "Salin teks"}</span>
          </button>
        </li>
        <li>
          <button type="button" onClick={() => window.print()} className={ACTION}>
            <Printer aria-hidden size={20} /> Cetak atau simpan PDF
          </button>
        </li>
        <li>
          <a href={`/api/letters/export?id=${id}`} download className={ACTION}>
            <Download aria-hidden size={20} /> Unduh sebagai teks
          </a>
        </li>
      </ul>
      <p className="px-3 text-sm text-muted">
        BHAKTI tidak pernah mengirim suratmu. Setelah kamu membagikannya, penerima bisa menyimpan salinannya.
      </p>
    </div>
  );
}
