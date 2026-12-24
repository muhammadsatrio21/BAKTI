"use client";

import { Maximize2, X } from "lucide-react";
import { useRef } from "react";

type PhotoViewerProps = { url: string; width: number; height: number; title: string };

/** Foto di halaman rincian. Menekannya membuka foto selebar layar; Esc atau tombol Tutup menutupnya. */
export function PhotoViewer({ url, width, height, title }: PhotoViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={`Perbesar foto ${title}`}
        className="group relative mx-auto block w-fit max-w-full overflow-hidden rounded-card bg-surface-2"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- alamat pribadi yang sementara */}
        <img
          src={url}
          alt={`Foto ${title}`}
          width={width}
          height={height}
          className="max-h-[70svh] w-auto object-contain"
        />
        <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-action text-on-action">
          <Maximize2 aria-hidden size={18} />
        </span>
      </button>
      <dialog
        ref={dialogRef}
        aria-label={`Foto ${title}`}
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="photo-dialog m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0"
      >
        <div className="pointer-events-none grid size-full place-items-center p-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- alamat pribadi yang sementara */}
          <img src={url} alt={`Foto ${title}`} className="pointer-events-auto max-h-full max-w-full rounded-input" />
        </div>
        <form method="dialog" className="absolute top-[max(12px,env(safe-area-inset-top))] right-3">
          <button
            type="submit"
            aria-label="Tutup foto"
            className="grid size-12 place-items-center rounded-full bg-surface text-ink shadow-card"
          >
            <X aria-hidden size={22} />
          </button>
        </form>
      </dialog>
    </>
  );
}
