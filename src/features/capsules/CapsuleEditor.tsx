"use client";

import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { SelectInput } from "@/components/ui/SelectInput";
import { Switch } from "@/components/ui/Switch";
import { TextArea } from "@/components/ui/TextArea";
import { TextInput } from "@/components/ui/TextInput";
import { formatDay } from "@/lib/dates";
import { tryAction } from "@/lib/tryAction";
import { useAutosave } from "@/lib/useAutosave";
import { lockCapsule, saveCapsule } from "./actions";
import {
  addMonths,
  BODY_MAX,
  CAPSULE_RECIPIENTS,
  DATE_SHORTCUTS,
  getDateLimits,
  TITLE_MAX,
  validateLock,
  type CapsuleInput,
} from "./config";

const RECIPIENT_OPTIONS = Object.entries(CAPSULE_RECIPIENTS).map(([value, { label }]) => ({ value, label }));
const STATUS_TEXT = {
  idle: "Drafmu tersimpan otomatis.",
  saving: "Menyimpan draf",
  saved: "Draf tersimpan",
  failed: "Draf belum tersimpan",
};

type CapsuleEditorProps = { id: string; initial: CapsuleInput; today: string };

export function CapsuleEditor({ id: initialId, initial, today }: CapsuleEditorProps) {
  const router = useRouter();
  // Halaman bisa dimuat ulang setelah simpan otomatis. Id dan isian yang sedang dipakai tidak boleh ikut berganti.
  const [id] = useState(initialId);
  const [input, setInput] = useState(initial);
  const [problem, setProblem] = useState<string>();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isLocking, startLocking] = useTransition();

  const save = useCallback((value: string) => saveCapsule(id, JSON.parse(value) as CapsuleInput), [id]);
  const autosave = useAutosave(JSON.stringify(input), save, !isLocking);
  const limits = getDateLimits(today);

  function change(values: Partial<CapsuleInput>) {
    setInput((current) => ({ ...current, ...values }));
    setProblem(undefined);
    setIsConfirming(false);
  }

  function askToLock() {
    const missing = validateLock(input, today);
    setProblem(missing);
    setIsConfirming(!missing);
  }

  function lock() {
    startLocking(async () => {
      if (!(await autosave.saveNow(true))) return setIsConfirming(false);
      const { error } = await tryAction(() => lockCapsule(id));
      if (error) return setProblem(error);
      router.push(`/family/time-capsule/${id}`);
    });
  }

  return (
    <div className="space-y-5">
      <SelectInput
        name="recipient"
        label="Untuk siapa?"
        options={RECIPIENT_OPTIONS}
        value={input.recipient}
        onChange={(event) => change({ recipient: event.target.value as CapsuleInput["recipient"] })}
      />
      <TextInput
        name="title"
        label="Judul kapsul"
        placeholder="Misalnya Untuk diriku saat lulus"
        maxLength={TITLE_MAX}
        value={input.title}
        onChange={(event) => change({ title: event.target.value })}
      />
      <TextArea
        name="body"
        label="Pesan"
        rows={7}
        maxLength={BODY_MAX}
        placeholder="Hari ini aku bersyukur karena ..."
        value={input.body}
        onChange={(event) => change({ body: event.target.value })}
      />
      <div>
        <TextInput
          name="opens_on"
          label="Boleh dibuka mulai"
          type="date"
          min={limits.min}
          max={limits.max}
          value={input.opens_on}
          onChange={(event) => change({ opens_on: event.target.value })}
        />
        <div role="group" aria-label="Pilih tanggal cepat" className="mt-2.5 flex flex-wrap gap-2">
          {DATE_SHORTCUTS.map(({ months, label }) => {
            const day = addMonths(today, months);
            return (
              <button
                key={months}
                type="button"
                aria-pressed={input.opens_on === day}
                onClick={() => change({ opens_on: day })}
                className="min-h-11 rounded-button border border-line px-3.5 text-[0.9375rem] font-semibold transition-colors hover:border-input-line aria-pressed:border-action aria-pressed:bg-primary-soft"
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-input bg-surface-2 py-2 pr-2 pl-4">
        <p>
          <span className="font-semibold">Ingatkan aku</span>
          <span className="block text-sm text-muted">
            Pukul 08.00 pada hari pembukaan, jika notifikasi HP kamu nyalakan di Pengaturan.
          </span>
        </p>
        <Switch
          label="Ingatkan aku pada hari pembukaan"
          checked={input.remind}
          onClick={() => change({ remind: !input.remind })}
        />
      </div>

      <p role="status" className="text-sm text-muted">
        {STATUS_TEXT[autosave.status]}
      </p>
      {(problem ?? autosave.error) && <FormAlert tone="error">{problem ?? autosave.error}</FormAlert>}

      {isConfirming ? (
        <div role="group" aria-label="Kunci kapsul" className="space-y-3 rounded-input bg-surface-2 p-4">
          <p>
            Setelah dikunci, pesan ini tidak bisa dibaca atau diubah sampai{" "}
            <strong className="font-semibold">{formatDay(input.opens_on)}</strong>. Kapsulnya tetap bisa dihapus.
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button variant="secondary" autoFocus disabled={isLocking} onClick={() => setIsConfirming(false)}>
              Belum dulu
            </Button>
            <Button isLoading={isLocking} loadingText="Mengunci" onClick={lock}>
              Kunci sekarang
            </Button>
          </div>
        </div>
      ) : (
        <Button onClick={askToLock}>
          <Lock aria-hidden size={19} /> Kunci kapsul
        </Button>
      )}
    </div>
  );
}
