"use client";

import { Download, LoaderCircle, Share2 } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { FormAlert } from "@/components/ui/FormAlert";

type ShareMemoryProps = {
  title: string;
  text: string;
  /** Tidak ada untuk catatan. */
  file?: { url: string; mime: string; downloadUrl: string; name: string };
  textHref: string;
};

const ACTION =
  "flex min-h-13 w-full items-center gap-3 rounded-input px-3 text-left font-semibold text-link transition-colors hover:bg-surface-2";

const noop = () => () => {};

/** Berbagi hanya lewat menu milik perangkat, setelah ditekan sendiri. BHAKTI tidak membuat tautan publik. */
export function ShareMemory({ title, text, file, textHref }: ShareMemoryProps) {
  const canShare = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false,
  );
  const readyFile = useRef<File>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "notice"; text: string }>();

  async function share() {
    setMessage(undefined);
    try {
      if (file && !readyFile.current) {
        setIsLoading(true);
        const response = await fetch(file.url);
        if (!response.ok) throw new Error("Berkas gagal diambil");
        readyFile.current = new File([await response.blob()], file.name, { type: file.mime });
      }
      const data: ShareData = { title, text };
      if (readyFile.current) {
        const files = [readyFile.current];
        if (!navigator.canShare?.({ files })) {
          setMessage({
            tone: "notice",
            text: "Perangkat ini belum bisa membagikan berkas. Unduh dulu, lalu kirim sendiri.",
          });
          return;
        }
        data.files = files;
      }
      await navigator.share(data);
    } catch (reason) {
      const name = reason instanceof DOMException ? reason.name : "";
      // AbortError berarti pengguna menutup menu berbagi. Itu bukan kesalahan.
      if (name === "AbortError") return;
      // Sebagian browser meminta satu ketukan lagi setelah berkasnya selesai diambil.
      if (name === "NotAllowedError")
        setMessage({ tone: "notice", text: "Berkasnya siap. Tekan Bagikan sekali lagi." });
      else setMessage({ tone: "error", text: "Belum bisa dibagikan. Muat ulang halaman, lalu coba lagi." });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {message && <FormAlert tone={message.tone}>{message.text}</FormAlert>}
      <ul className="space-y-1">
        {canShare && (
          <li>
            <button
              type="button"
              onClick={share}
              disabled={isLoading}
              aria-busy={isLoading || undefined}
              className={ACTION}
            >
              {isLoading ? (
                <LoaderCircle aria-hidden size={20} className="animate-spin" />
              ) : (
                <Share2 aria-hidden size={20} />
              )}
              Bagikan lewat aplikasi lain
            </button>
          </li>
        )}
        {file && (
          <li>
            <a href={file.downloadUrl} download className={ACTION}>
              <Download aria-hidden size={20} /> Unduh berkas
            </a>
          </li>
        )}
        <li>
          <a href={textHref} download className={ACTION}>
            <Download aria-hidden size={20} /> Unduh catatannya
          </a>
        </li>
      </ul>
      <p className="px-3 text-sm text-muted">
        BHAKTI tidak pernah mengirim kenanganmu. Sebelum membagikan, pastikan orang di dalamnya tidak keberatan.
      </p>
    </div>
  );
}
