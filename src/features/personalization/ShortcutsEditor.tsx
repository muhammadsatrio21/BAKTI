"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { useToast } from "@/components/ui/Toast";
import { ToolButton } from "@/components/ui/ToolButton";
import { saveShortcuts } from "@/features/profile/actions";
import { tryAction } from "@/lib/tryAction";
import { MAX_TILES, MIN_TILES, type TileId } from "./config";
import { TILES } from "./tiles";

type ShortcutsEditorProps = { initial: TileId[]; available: TileId[]; isCustom: boolean };

/** Memilih dan mengurutkan pintasan Beranda. Memakai tombol, bukan geser, supaya mudah di HP dan keyboard. */
export function ShortcutsEditor({ initial, available, isCustom }: ShortcutsEditorProps) {
  const showToast = useToast();
  const list = useRef<HTMLUListElement>(null);
  const [chosen, setChosen] = useState(initial);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const rest = available.filter((id) => !chosen.includes(id));
  const isChanged = chosen.join() !== initial.join();

  function move(index: number, step: -1 | 1) {
    const next = [...chosen];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setChosen(next);
  }

  function remove(id: TileId) {
    setChosen(chosen.filter((other) => other !== id));
    // Tombolnya ikut hilang, jadi fokus keyboard dipindah ke daftarnya.
    list.current?.focus();
  }

  function save(ids: TileId[] | null) {
    startTransition(async () => {
      const result = await tryAction(() => saveShortcuts(ids));
      setError(result.error);
      if (!result.error) showToast(ids ? "Pintasan Beranda tersimpan" : "Pintasan kembali ke awal");
    });
  }

  return (
    <div className="space-y-5">
      <p className="text-muted">
        Pilih {MIN_TILES} sampai {MAX_TILES} pintasan. Yang paling atas tampil lebih dulu.
      </p>
      <ul ref={list} tabIndex={-1} aria-label="Pintasan yang tampil" className="space-y-2 outline-none">
        {chosen.map((id, index) => {
          const { Icon, label } = TILES[id];
          return (
            <li key={id} className="flex min-h-13 items-center gap-3 rounded-input border border-line pr-1 pl-3.5">
              <Icon aria-hidden size={22} strokeWidth={1.6} className="shrink-0 text-link" />
              <span className="min-w-0 flex-1 leading-snug font-semibold">{label}</span>
              <span className="flex shrink-0">
                <ToolButton label={`Naikkan ${label}`} disabled={index === 0} onClick={() => move(index, -1)}>
                  <ArrowUp aria-hidden size={19} />
                </ToolButton>
                <ToolButton
                  label={`Turunkan ${label}`}
                  disabled={index === chosen.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown aria-hidden size={19} />
                </ToolButton>
                <ToolButton label={`Hapus ${label}`} disabled={chosen.length <= MIN_TILES} onClick={() => remove(id)}>
                  <X aria-hidden size={19} />
                </ToolButton>
              </span>
            </li>
          );
        })}
      </ul>

      {rest.length > 0 && (
        <div>
          <p id="pintasan-lain" className="mb-2.5 text-sm font-bold">
            {chosen.length < MAX_TILES ? "Tambahkan" : "Sudah penuh. Hapus satu untuk menambah yang lain."}
          </p>
          <ul aria-labelledby="pintasan-lain" className="flex flex-wrap gap-2">
            {rest.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  disabled={chosen.length >= MAX_TILES}
                  onClick={() => setChosen([...chosen, id])}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-line bg-surface-2 px-3 text-[0.9375rem] font-semibold transition-colors enabled:hover:border-input-line disabled:cursor-not-allowed disabled:text-muted"
                >
                  <Plus aria-hidden size={17} className="text-link" />
                  {TILES[id].label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && <FormAlert tone="error">{error}</FormAlert>}
      <div className="grid gap-3">
        <Button onClick={() => save(chosen)} disabled={!isChanged} isLoading={isPending} loadingText="Menyimpan">
          Simpan pintasan
        </Button>
        {isCustom && (
          <Button variant="secondary" onClick={() => save(null)} disabled={isPending}>
            Kembalikan ke awal
          </Button>
        )}
      </div>
    </div>
  );
}
