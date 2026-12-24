"use client";

import { Minus, Plus } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { Card, SectionTitle } from "@/components/ui/Card";
import { FormAlert } from "@/components/ui/FormAlert";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { tryAction } from "@/lib/tryAction";
import { setRamadanLog } from "./actions";
import { PAGES_PER_JUZ, PAGES_PER_LOG_MAX } from "./config";

type TilawahCardProps = { year: number; day: string; pages: number; target: number | null; total: number };

const STEP_CLASS =
  "grid size-12 place-items-center rounded-full border border-input-line text-link transition-colors hover:bg-surface-2 disabled:opacity-40";

export function TilawahCard({ year, day, pages: savedPages, target, total }: TilawahCardProps) {
  const [error, setError] = useState<string>();
  const [, startTransition] = useTransition();
  const [pages, setPages] = useOptimistic(savedPages);

  function change(amount: number) {
    const next = Math.min(PAGES_PER_LOG_MAX, Math.max(0, pages + amount));
    startTransition(async () => {
      setPages(next);
      setError((await tryAction(() => setRamadanLog(year, day, "tilawah", next))).error);
    });
  }

  return (
    <Card aria-labelledby="tilawah">
      <SectionTitle id="tilawah">Tilawah</SectionTitle>
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Kurangi satu halaman"
          disabled={pages === 0}
          onClick={() => change(-1)}
          className={STEP_CLASS}
        >
          <Minus aria-hidden size={21} />
        </button>
        <p role="status" className="text-center">
          <span className="block font-heading text-[2rem] leading-none font-bold tabular-nums">{pages}</span>
          <span className="text-muted">{target ? `dari ${target} halaman` : "halaman"}</span>
        </p>
        <button type="button" aria-label="Tambah satu halaman" onClick={() => change(1)} className={STEP_CLASS}>
          <Plus aria-hidden size={21} />
        </button>
      </div>
      {target && <ProgressBar className="mt-4" percent={Math.round((pages / target) * 100)} label="Target tilawah" />}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {[5, PAGES_PER_JUZ].map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => change(amount)}
            className="min-h-11 rounded-button border border-line px-4 text-[0.9375rem] font-semibold transition-colors hover:border-input-line"
          >
            +{amount} halaman{amount === PAGES_PER_JUZ && " (sekitar 1 juz)"}
          </button>
        ))}
      </div>
      {error && (
        <div className="mt-4">
          <FormAlert tone="error">{error}</FormAlert>
        </div>
      )}
      <p className="mt-4 text-sm text-muted">
        {total > 0
          ? `Sejauh ini ${total} halaman pada Ramadan ini.`
          : "Mulai dari halaman mana pun, sesuai kemampuanmu."}
      </p>
    </Card>
  );
}
