"use client";

import { Undo2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { FormAlert } from "@/components/ui/FormAlert";
import { Switch } from "@/components/ui/Switch";
import { saveTasbih } from "./actions";
import { MAX_COUNT, MAX_TARGET, isTarget, type Tasbih } from "./tasbih";

const TARGETS = [33, 99, 100, null];
const SAVE_DELAY = 800;
const RADIUS = 134;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const subscribeNever = () => () => {};
const canVibrate = () => "vibrate" in navigator;

const save = (tasbih: Tasbih) =>
  saveTasbih(tasbih).catch(() => ({ error: "Hitungan belum tersimpan. Periksa koneksi internetmu." }));

export function TasbihCounter({ initial, askReset }: { initial: Tasbih; askReset: boolean }) {
  const [tasbih, setTasbih] = useState(initial);
  const [error, setError] = useState<string>();
  const [isAsking, setIsAsking] = useState(askReset);
  const supportsVibration = useSyncExternalStore(subscribeNever, canVibrate, () => false);
  const latest = useRef(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    const result = await save(latest.current);
    setError(result.error);
    return result;
  }, []);

  function change(next: Partial<Tasbih>) {
    latest.current = { ...latest.current, ...next };
    setTasbih(latest.current);
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY);
  }

  // Hitungan yang belum sempat disimpan dikirim saat halaman ditutup atau ditinggalkan.
  useEffect(() => {
    const flushPending = () => {
      if (timer.current !== undefined) void flush();
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") flushPending();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      flushPending();
    };
  }, [flush]);

  const { count, target, vibrate } = tasbih;
  const isReached = target !== null && count >= target;
  const progress = target === null ? 0 : Math.min(count / target, 1);

  function increment() {
    const next = Math.min(latest.current.count + 1, MAX_COUNT);
    change({ count: next });
    setIsAsking(false);
    if (vibrate && supportsVibration) navigator.vibrate(next === target ? [60, 60, 60] : 15);
  }

  async function reset() {
    const before = latest.current;
    latest.current = { ...before, count: 0 };
    const result = await flush();
    if (result.error) latest.current = before;
    else setIsAsking(false);
    setTasbih(latest.current);
    return result;
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="flex flex-col items-center">
        {isAsking && (
          <div className="mb-5 w-full max-w-md rounded-card bg-notice-bg px-4 py-3 text-notice">
            <p>Hitungan terakhirmu masih {count.toLocaleString("id-ID")}.</p>
            <div className="flex flex-wrap gap-x-5">
              <button type="button" onClick={reset} className="min-h-11 font-bold underline underline-offset-4">
                Mulai dari nol
              </button>
              <button
                type="button"
                onClick={() => setIsAsking(false)}
                className="min-h-11 font-bold underline underline-offset-4"
              >
                Teruskan hitungan
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={increment}
          aria-label="Hitung satu"
          aria-describedby="hasil-hitungan"
          className="relative grid aspect-square w-full max-w-[300px] touch-manipulation place-items-center rounded-full bg-surface shadow-card transition-transform select-none active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          <svg aria-hidden viewBox="0 0 300 300" className="absolute inset-0 size-full -rotate-90">
            <circle cx="150" cy="150" r={RADIUS} fill="none" strokeWidth="14" className="stroke-primary-soft" />
            {progress > 0 && (
              <circle
                cx="150"
                cy="150"
                r={RADIUS}
                fill="none"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
                className="stroke-action transition-[stroke-dashoffset] duration-200 motion-reduce:transition-none"
              />
            )}
          </svg>
          <span className="relative text-center">
            <span
              className={`block font-heading leading-none font-bold tracking-[-0.03em] tabular-nums ${
                count > 9999 ? "text-[44px]" : "text-[76px]"
              }`}
            >
              {count.toLocaleString("id-ID")}
            </span>
            <span className="mt-3 block text-muted">{target === null ? "Tanpa target" : `Target ${target}`}</span>
          </span>
        </button>
        <p id="hasil-hitungan" aria-live="polite" className="mt-5 min-h-7 text-center font-semibold text-link">
          {isReached ? `Target ${target} sudah tercapai` : "Ketuk lingkaran untuk menghitung"}
        </p>

        <div className="mt-3 w-full max-w-md">
          {error && (
            <FormAlert tone="error">
              {error}
              <button type="button" onClick={flush} className="ml-2 min-h-11 font-bold underline">
                Coba lagi
              </button>
            </FormAlert>
          )}
          <div className="flex flex-wrap items-start justify-between gap-x-4">
            <button
              type="button"
              disabled={count === 0}
              onClick={() => change({ count: latest.current.count - 1 })}
              className="inline-flex min-h-12 items-center gap-2 font-semibold text-link disabled:opacity-40"
            >
              <Undo2 aria-hidden size={20} />
              Kurangi satu
            </button>
            {count > 0 && (
              <ConfirmAction
                label="Mulai dari nol"
                question={`Hapus hitungan ${count.toLocaleString("id-ID")} dan mulai dari nol?`}
                confirmLabel="Mulai dari nol"
                action={reset}
              />
            )}
          </div>
        </div>
      </div>

      <Card aria-labelledby="target">
        <h2 id="target" className="font-heading text-lg font-semibold">
          Target
        </h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {TARGETS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={target === option}
              onClick={() => change({ target: option })}
              className={`min-h-12 rounded-input border font-semibold ${option === null ? "col-span-3" : ""} ${
                target === option ? "border-action bg-primary-soft text-link" : "border-input-line hover:bg-surface-2"
              }`}
            >
              {option ?? "Tanpa target"}
            </button>
          ))}
        </div>
        <form
          className="mt-4"
          onSubmit={(event) => {
            event.preventDefault();
            const custom = Number(new FormData(event.currentTarget).get("target"));
            if (isTarget(custom)) change({ target: custom });
          }}
        >
          <label htmlFor="target-lain" className="text-sm font-bold">
            Target lain
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="target-lain"
              name="target"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_TARGET}
              required
              className="h-12 w-full min-w-0 rounded-input border border-input-line bg-surface px-4 text-base tabular-nums"
            />
            <button type="submit" className="min-h-12 rounded-input border border-input-line px-5 font-semibold text-link">
              Pakai
            </button>
          </div>
        </form>
        {supportsVibration && (
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
            <span className="font-semibold">Getar saat menghitung</span>
            <Switch label="Getar saat menghitung" checked={vibrate} onClick={() => change({ vibrate: !vibrate })} />
          </div>
        )}
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Hitungan ini hanya alat bantu mengingat jumlah, bukan ukuran pahala atau kualitas ibadah. Hanya kamu yang bisa
          melihatnya.
        </p>
      </Card>
    </div>
  );
}
