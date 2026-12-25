"use client";

import { Check, Copy, Download, Printer, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { FormAlert } from "./FormAlert";

type ExportActionsProps = { title: string; text: string; downloadHref: string };

const noop = () => () => {};
const ACTION =
  "flex min-h-13 w-full items-center gap-3 rounded-input px-3 text-left font-semibold text-link transition-colors hover:bg-surface-2";

/** Berbagi, menyalin, mencetak, dan mengunduh tulisan. Tidak ada yang berjalan sebelum pengguna menekannya. */
export function ExportActions({ title, text, downloadHref }: ExportActionsProps) {
  const canShare = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false,
  );
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string>();

  async function share() {
    try {
      await navigator.share({ title, text });
    } catch (reason) {
      // Pengguna menutup menu berbagi. Itu bukan kesalahan.
      if (!(reason instanceof DOMException && reason.name === "AbortError")) setError("Belum bisa dibagikan.");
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
          <a href={downloadHref} download className={ACTION}>
            <Download aria-hidden size={20} /> Unduh sebagai teks
          </a>
        </li>
      </ul>
      <p className="px-3 text-sm text-muted">
        BHAKTI tidak pernah mengirim tulisanmu. Setelah kamu membagikannya, penerima bisa menyimpan salinannya.
      </p>
    </div>
  );
}
