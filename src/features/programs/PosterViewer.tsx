"use client";

import { ChevronLeft, ChevronRight, Download, Maximize2, Share2, X, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import type { Poster } from "./config";

type PosterViewerProps = {
  posters: Poster[];
  /** "cover" = satu poster dipotong untuk kartu, "gallery" = semua poster berjajar utuh. */
  layout: "cover" | "gallery";
  /** Poster teratas langsung terlihat, jadi tidak ditunda memuatnya. */
  isPriority?: boolean;
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const TOOL =
  "grid size-11 shrink-0 place-items-center rounded-full bg-surface text-ink shadow-card transition-colors hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-45";

/** Poster asli penyelenggara: bisa dibuka penuh, diperbesar, diunduh, dan dibagikan. */
export function PosterViewer({ posters, layout, isPriority = false }: PosterViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const [notice, setNotice] = useState("");
  const poster = posters[index];
  if (!poster) return null;

  function show(next: number) {
    setIndex(next);
    setZoom(MIN_ZOOM);
    setNotice("");
  }

  function open(next: number) {
    show(next);
    dialog.current?.showModal();
  }

  async function share() {
    setNotice("");
    const url = new URL(poster.src, window.location.origin).href;
    try {
      const blob = await (await fetch(poster.src)).blob();
      const file = new File([blob], poster.src.split("/").pop() ?? "poster.jpeg", { type: blob.type });
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], title: poster.title });
      if (navigator.share) return await navigator.share({ title: poster.title, url });
      await navigator.clipboard.writeText(url);
      setNotice("Tautan poster disalin");
    } catch (error) {
      // Pengguna menutup menu berbagi: tidak perlu pesan.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setNotice("Belum bisa dibagikan. Unduh posternya, lalu bagikan sendiri.");
    }
  }

  const isLoading = loadedSrc !== poster.src;
  return (
    <>
      {layout === "cover" ? (
        <button
          type="button"
          onClick={() => open(0)}
          aria-label={`Lihat poster ${posters[0].title}`}
          className="group relative block aspect-4/3 w-full overflow-hidden rounded-input bg-surface-2"
        >
          <Image
            src={posters[0].src}
            alt={posters[0].alt}
            fill
            priority={isPriority}
            sizes="(min-width: 1024px) 520px, 100vw"
            className="object-cover object-top transition-transform duration-300 ease-(--ease-calm) group-hover:scale-[1.02]"
          />
          <OpenBadge />
        </button>
      ) : (
        <ul className="grid grid-cols-2 items-start gap-3 sm:gap-4">
          {posters.map((item, at) => (
            <li key={item.src}>
              <button
                type="button"
                onClick={() => open(at)}
                aria-label={`Lihat poster ${item.title}`}
                className="card-link relative block w-full overflow-hidden rounded-card border border-line bg-surface-2"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  sizes="(min-width: 1024px) 240px, 46vw"
                  className="aspect-4/5 w-full object-cover object-top"
                />
                <OpenBadge />
              </button>
              <p className="mt-2 text-[0.9375rem] leading-snug font-semibold">{item.title}</p>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        aria-label={`Poster ${poster.title}`}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" && index > 0 && zoom === MIN_ZOOM) show(index - 1);
          if (event.key === "ArrowRight" && index < posters.length - 1 && zoom === MIN_ZOOM) show(index + 1);
        }}
        className="photo-dialog m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2 sm:px-5">
            <p className="line-clamp-2 min-w-0 flex-1 text-[0.9375rem] leading-snug font-semibold text-white">
              {poster.title}
            </p>
            <button type="button" aria-label="Bagikan poster" onClick={share} className={TOOL}>
              <Share2 aria-hidden size={19} />
            </button>
            <a href={poster.src} download aria-label="Unduh poster" className={TOOL}>
              <Download aria-hidden size={19} />
            </a>
            <button type="button" aria-label="Tutup poster" onClick={() => dialog.current?.close()} className={TOOL}>
              <X aria-hidden size={21} />
            </button>
          </div>

          {/* Saat diperbesar, posternya digeser dengan jari, roda tetikus, atau tombol panah. */}
          <div tabIndex={0} role="group" aria-label="Gambar poster" className="min-h-0 flex-1 overflow-auto overscroll-contain">
            <div className="grid min-h-full w-max min-w-full place-items-center px-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- berkas asli, tanpa dikompres ulang */}
              <img
                key={poster.src}
                src={poster.src}
                alt={poster.alt}
                width={poster.width}
                height={poster.height}
                loading="lazy"
                onLoad={() => setLoadedSrc(poster.src)}
                onDoubleClick={() => setZoom(zoom === MIN_ZOOM ? 2 : MIN_ZOOM)}
                style={{ "--ratio": poster.width / poster.height, "--zoom": zoom } as CSSProperties}
                className={`h-auto w-[calc(min(100vw-24px,(100dvh-152px)*var(--ratio))*var(--zoom))] max-w-none rounded-input transition-[width,opacity] duration-200 ${isLoading ? "opacity-0" : ""}`}
              />
            </div>
            {isLoading && (
              <div role="status" aria-label="Memuat poster" className="absolute inset-0 grid place-items-center text-white">
                <LoadingIndicator size={32} />
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 px-3 pt-2 pb-[max(12px,env(safe-area-inset-bottom))]">
            {posters.length > 1 && (
              <button
                type="button"
                aria-label="Poster sebelumnya"
                disabled={index === 0}
                onClick={() => show(index - 1)}
                className={`${TOOL} mr-auto`}
              >
                <ChevronLeft aria-hidden size={21} />
              </button>
            )}
            <button
              type="button"
              aria-label="Perkecil"
              disabled={zoom === MIN_ZOOM}
              onClick={() => setZoom(Math.max(MIN_ZOOM, zoom - 0.5))}
              className={TOOL}
            >
              <ZoomOut aria-hidden size={19} />
            </button>
            <output aria-label="Pembesaran" className="w-14 text-center font-semibold text-white tabular-nums">
              {zoom * 100}%
            </output>
            <button
              type="button"
              aria-label="Perbesar"
              disabled={zoom === MAX_ZOOM}
              onClick={() => setZoom(Math.min(MAX_ZOOM, zoom + 0.5))}
              className={TOOL}
            >
              <ZoomIn aria-hidden size={19} />
            </button>
            {posters.length > 1 && (
              <button
                type="button"
                aria-label="Poster berikutnya"
                disabled={index === posters.length - 1}
                onClick={() => show(index + 1)}
                className={`${TOOL} ml-auto`}
              >
                <ChevronRight aria-hidden size={21} />
              </button>
            )}
          </div>
          <p role="status" className="px-4 pb-3 text-center text-sm text-white empty:hidden">
            {notice}
          </p>
        </div>
      </dialog>
    </>
  );
}

const OpenBadge = () => (
  <span className="absolute right-2.5 bottom-2.5 grid size-10 place-items-center rounded-full bg-action text-on-action shadow-card">
    <Maximize2 aria-hidden size={18} />
  </span>
);
