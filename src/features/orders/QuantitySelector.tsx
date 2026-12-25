"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

type QuantitySelectorProps = { value: number; max: number; unit: string; onChange: (value: number) => void };

const STEP =
  "grid size-12 shrink-0 place-items-center rounded-input bg-primary-soft text-link transition-[background-color,transform] duration-150 enabled:hover:bg-primary-soft-hover enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-45";

/** Jumlah bulat antara 1 dan `max`. Huruf, tanda minus, dan koma tidak bisa masuk. */
export function QuantitySelector({ value, max, unit, onChange }: QuantitySelectorProps) {
  // Boleh kosong sebentar selama mengetik.
  const [draft, setDraft] = useState<string>();

  function type(text: string) {
    // Angka utuh yang pertama saja, jadi "2,5" menjadi 2 dan bukan 25.
    const amount = Number(text.match(/\d+/)?.[0] ?? 0);
    if (amount < 1) return setDraft("");
    setDraft(undefined);
    onChange(Math.min(max, amount));
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <label htmlFor="quantity" className="font-semibold">
        Jumlah <span className="font-normal text-muted">({unit})</span>
      </label>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Kurangi jumlah"
          disabled={value <= 1}
          onClick={() => onChange(value - 1)}
          className={STEP}
        >
          <Minus aria-hidden size={20} />
        </button>
        <input
          id="quantity"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={draft ?? value}
          onChange={(event) => type(event.target.value)}
          onBlur={() => setDraft(undefined)}
          aria-describedby="quantity-info"
          className="h-12 w-16 rounded-input border border-input-line bg-surface text-center text-lg font-bold tabular-nums focus:border-action focus:ring-3 focus:ring-action/20 focus:outline-none"
        />
        <button
          type="button"
          aria-label="Tambah jumlah"
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className={STEP}
        >
          <Plus aria-hidden size={20} />
        </button>
      </div>
      <p id="quantity-info" className={value >= max ? "w-full text-right text-sm text-muted" : "sr-only"}>
        Paling banyak {max} {unit} sekali pesan.
      </p>
    </div>
  );
}
