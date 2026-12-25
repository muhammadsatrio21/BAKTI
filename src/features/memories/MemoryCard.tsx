import { CalendarDays, ImageIcon, ImageOff, Mic, NotebookText, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { formatDay } from "@/lib/dates";
import { AudioPlayer } from "./AudioPlayer";
import { getMemoryTitle, MEMORY_KINDS, type MemoryKind } from "./config";
import type { MemoryWithMedia } from "./data";
import { FavoriteButton } from "./FavoriteButton";

export const KIND_ICONS: Record<MemoryKind, LucideIcon> = { foto: ImageIcon, suara: Mic, catatan: NotebookText };

function Preview({ memory, title }: { memory: MemoryWithMedia; title: string }) {
  const { kind, main, thumbnail, body } = memory;
  if (kind === "catatan") {
    return (
      <p className="line-clamp-4 px-4 pt-4 pb-10 text-[0.9375rem] leading-relaxed break-words sm:px-6 sm:pt-5">
        {body}
      </p>
    );
  }
  if (kind === "suara" && main) {
    return (
      <div className="relative z-10 grid size-full place-items-center px-3 pb-8">
        <AudioPlayer url={main.url} durationMs={main.duration_ms ?? 1} peaks={main.peaks ?? []} label={title} />
      </div>
    );
  }
  if (kind === "foto" && thumbnail) {
    return (
      // Alamat foto bersifat pribadi dan sementara, jadi tidak lewat pengolah gambar Next.js.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={thumbnail.url}
        alt=""
        width={thumbnail.width ?? undefined}
        height={thumbnail.height ?? undefined}
        loading="lazy"
        decoding="async"
        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    );
  }
  return (
    <span className="grid size-full place-items-center text-muted">
      <ImageOff aria-hidden size={26} strokeWidth={1.5} />
    </span>
  );
}

/** Seluruh kartu menuju rincian. Tombol putar dan favorit berada di atas tautannya. */
export function MemoryCard({ memory }: { memory: MemoryWithMedia }) {
  const title = getMemoryTitle(memory);
  const Icon = KIND_ICONS[memory.kind];
  return (
    <li className="group card-link relative flex flex-col overflow-hidden rounded-card border border-line bg-surface p-2 shadow-card">
      <div className="relative h-44 overflow-hidden rounded-input bg-primary-soft sm:h-48">
        <Preview memory={memory} title={title} />
        <span className="absolute bottom-2 left-2 grid size-8 place-items-center rounded-lg bg-action text-on-action">
          <Icon aria-hidden size={17} strokeWidth={1.8} />
        </span>
      </div>
      <div className="flex flex-1 items-start gap-1 pt-2.5 pl-2">
        <div className="min-w-0 flex-1 pb-2">
          <h3 className="line-clamp-2 leading-snug font-semibold break-words">
            <Link
              href={`/family/memories/${memory.id}`}
              className="rounded-md outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-action"
            >
              <span className="sr-only">{MEMORY_KINDS[memory.kind].label}: </span>
              {title}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <CalendarDays aria-hidden size={16} strokeWidth={1.7} className="shrink-0" />
            {formatDay(memory.happened_on)}
          </p>
        </div>
        <div className="relative z-10">
          <FavoriteButton id={memory.id} title={title} isFavorite={memory.is_favorite} />
        </div>
      </div>
    </li>
  );
}
