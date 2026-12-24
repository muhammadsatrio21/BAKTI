"use client";

import { Bookmark, Maximize2, Minimize2, Minus, Plus, Settings2 } from "lucide-react";
import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { Switch } from "@/components/ui/Switch";
import { saveQuranSettings, setBookmark } from "./actions";
import { getJuzStartingAt, type Surah } from "./catalog";
import { FONT_SIZES, type QuranSettings } from "./settings";
import type { Ayah } from "./text";
import { TOOLBAR_ID, getAyahId, scrollToAyah, useReadingPosition } from "./useReadingPosition";

type QuranReaderProps = {
  surah: Surah;
  basmalah?: string;
  ayahs: Ayah[];
  bookmarked: number[];
  settings: QuranSettings;
  lastAyah?: number;
};

/** Menunggu tampilan baru selesai digambar, karena tinggi ayatnya bisa berubah. */
const scrollAfterRender = (ayah: number) =>
  requestAnimationFrame(() => requestAnimationFrame(() => scrollToAyah(ayah)));

const OFFLINE = "Belum bisa menyimpan. Periksa koneksi internetmu, lalu coba lagi.";

export function QuranReader({ surah, basmalah, ayahs, bookmarked, settings: initialSettings, lastAyah: savedAyah }: QuranReaderProps) {
  const position = useReadingPosition(surah.number, ayahs.length, savedAyah);
  const { lastAyah } = position;
  const [settings, setSettings] = useState(initialSettings);
  const [bookmarks, setBookmarks] = useState(() => new Set(bookmarked));
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string>();
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Mode fokus menyembunyikan navigasi lewat aturan `data-reading` di globals.css.
  useEffect(() => {
    if (!isFocused) return;
    const page = document.documentElement;
    page.dataset.reading = "focus";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsFocused(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      delete page.dataset.reading;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFocused]);

  /** Mengubah tampilan tanpa kehilangan ayat yang sedang dibaca. */
  function keepPosition(change: () => void) {
    const ayah = position.current;
    change();
    if (ayah > 1) scrollAfterRender(ayah);
  }

  function changeSettings(next: QuranSettings) {
    keepPosition(() => setSettings(next));
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const result = await saveQuranSettings(next).catch(() => ({ error: OFFLINE }));
      setError(result.error);
    }, 500);
  }

  const toggleBookmark = useCallback(
    async (ayah: number, isBookmarked: boolean) => {
      const apply = (value: boolean) =>
        setBookmarks((previous) => {
          const next = new Set(previous);
          if (value) next.add(ayah);
          else next.delete(ayah);
          return next;
        });
      apply(isBookmarked);
      const result = await setBookmark(surah.number, ayah, isBookmarked).catch(() => ({ error: OFFLINE }));
      setError(result.error);
      if (result.error) apply(!isBookmarked);
    },
    [surah.number],
  );

  const message = error ?? position.error;
  const size = settings.font_size;

  return (
    <div>
      <div
        id={TOOLBAR_ID}
        className="sticky top-0 z-10 -mx-5 border-b border-line bg-bg px-5 pt-[env(safe-area-inset-top)] sm:-mx-8 sm:px-8 xl:mx-0 xl:px-0"
      >
        <div className="flex min-h-14 items-center gap-1">
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-heading font-semibold">{surah.name}</span>
            <span className="text-sm text-muted tabular-nums">
              Ayat {position.current} dari {ayahs.length}
            </span>
          </p>
          <ToolButton label="Tampilan bacaan" isPressed={isPanelOpen} onClick={() => setIsPanelOpen(!isPanelOpen)}>
            <Settings2 aria-hidden size={22} strokeWidth={1.7} />
          </ToolButton>
          <ToolButton
            label="Mode fokus"
            isPressed={isFocused}
            onClick={() => keepPosition(() => setIsFocused(!isFocused))}
          >
            {isFocused ? (
              <Minimize2 aria-hidden size={21} strokeWidth={1.7} />
            ) : (
              <Maximize2 aria-hidden size={21} strokeWidth={1.7} />
            )}
          </ToolButton>
        </div>

        {isPanelOpen && (
          <div className="grid gap-x-8 gap-y-1 border-t border-line py-2 sm:grid-cols-3">
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="font-semibold">Ukuran huruf Arab</span>
              <span className="flex items-center">
                <ToolButton
                  label="Perkecil huruf Arab"
                  disabled={size === 1}
                  onClick={() => changeSettings({ ...settings, font_size: size - 1 })}
                >
                  <Minus aria-hidden size={20} />
                </ToolButton>
                <output aria-label="Ukuran huruf" className="w-5 text-center font-semibold tabular-nums">
                  {size}
                </output>
                <ToolButton
                  label="Perbesar huruf Arab"
                  disabled={size === FONT_SIZES.length}
                  onClick={() => changeSettings({ ...settings, font_size: size + 1 })}
                >
                  <Plus aria-hidden size={20} />
                </ToolButton>
              </span>
            </div>
            <div className="flex min-h-12 items-center justify-between gap-3">
              <span className="font-semibold">Terjemahan</span>
              <Switch
                label="Tampilkan terjemahan"
                checked={settings.show_translation}
                onClick={() => changeSettings({ ...settings, show_translation: !settings.show_translation })}
              />
            </div>
            <JumpToAyah
              count={ayahs.length}
              onJump={(ayah) => {
                setIsPanelOpen(false);
                scrollAfterRender(ayah);
              }}
            />
          </div>
        )}

        {message && (
          <div className="pb-3">
            <FormAlert tone="error">
              {message}
              {!error && (
                <button type="button" onClick={position.retry} className="ml-2 min-h-11 font-bold underline">
                  Coba lagi
                </button>
              )}
            </FormAlert>
          </div>
        )}
      </div>

      {lastAyah !== undefined && lastAyah > 1 && position.current === 1 && (
        <button
          type="button"
          onClick={() => scrollToAyah(lastAyah)}
          className="mt-4 min-h-12 w-full rounded-button bg-primary-soft px-4 font-semibold text-link"
        >
          Lanjutkan dari ayat {lastAyah}
        </button>
      )}

      {basmalah && (
        <p lang="ar" dir="rtl" className="mt-8 text-center font-arabic text-[30px] leading-[2.1]">
          {basmalah}
        </p>
      )}

      <ol className="divide-y divide-line">
        {ayahs.map((ayah) => (
          <AyahItem
            key={ayah.number}
            ayah={ayah}
            juz={getJuzStartingAt(surah.number, ayah.number)}
            fontSize={FONT_SIZES[size - 1]}
            showTranslation={settings.show_translation}
            isBookmarked={bookmarks.has(ayah.number)}
            onToggleBookmark={toggleBookmark}
          />
        ))}
      </ol>
    </div>
  );
}

type AyahItemProps = {
  ayah: Ayah;
  juz?: number;
  fontSize: number;
  showTranslation: boolean;
  isBookmarked: boolean;
  onToggleBookmark: (ayah: number, isBookmarked: boolean) => void;
};

/** `memo` menjaga guliran tetap ringan di surah yang panjang. */
const AyahItem = memo(function AyahItem({
  ayah: { number, arabic, translation, footnotes },
  juz,
  fontSize,
  showTranslation,
  isBookmarked,
  onToggleBookmark,
}: AyahItemProps) {
  return (
    <li id={getAyahId(number)} className="scroll-mt-20 py-6">
      {juz && <p className="mb-3 font-heading text-sm font-semibold text-link">Awal juz {juz}</p>}
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-full border border-gold text-sm font-bold tabular-nums">
          <span className="sr-only">Ayat </span>
          {number}
        </span>
        <ToolButton
          label={`Tandai ayat ${number}`}
          isPressed={isBookmarked}
          onClick={() => onToggleBookmark(number, !isBookmarked)}
        >
          <Bookmark aria-hidden size={22} strokeWidth={1.7} className={isBookmarked ? "fill-current" : ""} />
        </ToolButton>
      </div>
      <p lang="ar" dir="rtl" className="mt-2 font-arabic leading-[2.2]" style={{ fontSize }}>
        {arabic}
      </p>
      {showTranslation && (
        <>
          <p className="mt-4 leading-relaxed">{translation}</p>
          {footnotes && (
            <details className="mt-1 text-[15px] text-muted">
              <summary className="flex min-h-11 w-fit cursor-pointer items-center font-semibold text-link underline-offset-4 hover:underline">
                Catatan kaki
              </summary>
              <p className="pb-1 leading-relaxed whitespace-pre-line">{footnotes}</p>
            </details>
          )}
        </>
      )}
    </li>
  );
});

type ToolButtonProps = {
  label: string;
  isPressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

function ToolButton({ label, isPressed, disabled, onClick, children }: ToolButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={isPressed}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-11 shrink-0 place-items-center rounded-input text-link hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40 ${
        isPressed ? "bg-primary-soft" : ""
      }`}
    >
      {children}
    </button>
  );
}

function JumpToAyah({ count, onJump }: { count: number; onJump: (ayah: number) => void }) {
  return (
    <form
      className="flex min-h-12 items-center justify-between gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onJump(Number(new FormData(event.currentTarget).get("ayah")));
      }}
    >
      <label htmlFor="ke-ayat" className="font-semibold">
        Ke ayat
      </label>
      <span className="flex gap-2">
        <input
          id="ke-ayat"
          name="ayah"
          type="number"
          inputMode="numeric"
          min={1}
          max={count}
          required
          className="h-11 w-20 rounded-input border border-input-line bg-surface px-3 text-base tabular-nums"
        />
        <button type="submit" className="min-h-11 rounded-input border border-input-line px-4 font-semibold text-link">
          Buka
        </button>
      </span>
    </form>
  );
}
