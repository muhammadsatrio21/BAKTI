"use client";

import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import { formatDuration } from "./config";

type AudioPlayerProps = {
  url: string;
  durationMs: number;
  peaks: number[];
  /** Judul rekaman untuk pembaca layar. */
  label: string;
};

/** Pemutar suara. Tidak pernah berjalan sebelum ditekan, dan hanya satu rekaman yang berbunyi. */
export function AudioPlayer({ url, durationMs, peaks, label }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [hasError, setHasError] = useState(false);
  const progress = Math.min(1, position / durationMs);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) return audio.pause();
    document.querySelectorAll("audio").forEach((other) => other !== audio && other.pause());
    try {
      setHasError(false);
      await audio.play();
    } catch {
      setHasError(true);
    }
  }

  function seek(value: number) {
    if (audioRef.current) audioRef.current.currentTime = value / 1000;
    setPosition(value);
  }

  return (
    <div className="w-full min-w-0">
      <div className="flex items-center gap-2.5 rounded-card bg-surface p-2 pr-3 shadow-card">
        <audio
          ref={audioRef}
          src={url}
          preload="none"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setPosition(0)}
          onError={() => setHasError(true)}
          onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime * 1000)}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={`${isPlaying ? "Jeda" : "Putar"} ${label}`}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-action text-on-action transition-colors hover:bg-action-hover"
        >
          {isPlaying ? (
            <Pause aria-hidden size={20} fill="currentColor" strokeWidth={0} />
          ) : (
            <Play aria-hidden size={20} fill="currentColor" strokeWidth={0} className="ml-0.5" />
          )}
        </button>
        <div className="relative h-11 min-w-0 flex-1 rounded-md has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action">
          <div aria-hidden className="flex h-full items-center gap-px sm:gap-0.5">
            {peaks.map((peak, index) => (
              <span
                key={index}
                style={{ height: `${Math.max(8, peak * 0.8)}%` }}
                className={`min-w-px flex-1 rounded-full transition-colors duration-200 ${
                  (index + 0.5) / peaks.length <= progress ? "bg-action" : "bg-(--sage-wash)"
                } ${isPlaying && Math.floor(progress * peaks.length) === index ? "animate-pop" : ""}`}
              />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={durationMs}
            step={1000}
            value={Math.min(position, durationMs)}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label={`Posisi ${label}`}
            aria-valuetext={`${formatDuration(position)} dari ${formatDuration(durationMs)}`}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </div>
        <span className="shrink-0 text-sm font-semibold tabular-nums">
          {formatDuration(position > 0 ? position : durationMs)}
        </span>
      </div>
      {hasError && (
        <p role="alert" className="mt-2 text-sm text-danger">
          Suara belum bisa diputar. Muat ulang halaman, lalu coba lagi.
        </p>
      )}
    </div>
  );
}
