"use client";

import { Heart } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { tryAction } from "@/lib/tryAction";
import { setFavorite } from "./actions";

type FavoriteButtonProps = { id: string; title: string; isFavorite: boolean };

export function FavoriteButton({ id, title, isFavorite }: FavoriteButtonProps) {
  const [current, setCurrent] = useOptimistic(isFavorite);
  const [, startTransition] = useTransition();

  // Jika gagal tersimpan, tampilannya kembali ke keadaan semula dengan sendirinya.
  const toggle = () =>
    startTransition(async () => {
      setCurrent(!current);
      await tryAction(() => setFavorite(id, !current));
    });

  return (
    <button
      type="button"
      aria-pressed={current}
      aria-label={`Favorit: ${title}`}
      onClick={toggle}
      className="grid size-11 shrink-0 place-items-center rounded-full text-link transition-colors hover:bg-surface-2"
    >
      <Heart
        key={String(current)}
        aria-hidden
        size={21}
        strokeWidth={1.7}
        className={current ? "animate-pop fill-gold text-link" : ""}
      />
    </button>
  );
}
