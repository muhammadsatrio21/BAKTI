"use client";

import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { formatDuration, RECORDING_MAX_MS } from "./config";

/** Urutan pilihan: yang paling banyak bisa diputar di perangkat lain didahulukan. */
const FORMATS = ["audio/mp4;codecs=mp4a.40.2", "audio/webm;codecs=opus", "audio/mp4"];
/** Cukup jernih untuk suara orang, dan 10 menit hanya sekitar 3,5 MB. */
const BITS_PER_SECOND = 48_000;

type VoiceRecorderProps = { disabled?: boolean; onRecorded: (recording: Blob) => void };

export function VoiceRecorder({ disabled, onRecorded }: VoiceRecorderProps) {
  const recorderRef = useRef<MediaRecorder>(null);
  const [startedAt, setStartedAt] = useState<number>();
  const [elapsed, setElapsed] = useState(0);
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState<string>();

  // Meninggalkan halaman mematikan mikrofon dan membatalkan rekaman.
  useEffect(
    () => () => {
      const recorder = recorderRef.current;
      if (!recorder) return;
      recorder.onstop = null;
      if (recorder.state !== "inactive") recorder.stop();
      recorder.stream.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  useEffect(() => {
    if (!startedAt) return;
    const timer = setInterval(() => {
      const time = Date.now() - startedAt;
      setElapsed(time);
      if (time >= RECORDING_MAX_MS && recorderRef.current?.state === "recording") recorderRef.current.stop();
    }, 250);
    return () => clearInterval(timer);
  }, [startedAt]);

  async function start() {
    setError(undefined);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Browser ini belum bisa merekam. Pilih berkas suara yang sudah ada.");
      return;
    }
    setIsAsking(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = FORMATS.find((format) => MediaRecorder.isTypeSupported(format));
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: BITS_PER_SECOND });
      const chunks: Blob[] = [];
      recorder.ondataavailable = ({ data }) => chunks.push(data);
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setStartedAt(undefined);
        onRecorded(new Blob(chunks, { type: recorder.mimeType }));
      };
      recorderRef.current = recorder;
      recorder.start();
      setElapsed(0);
      setStartedAt(Date.now());
    } catch (reason) {
      const isDenied = reason instanceof DOMException && reason.name === "NotAllowedError";
      setError(
        isDenied
          ? "Mikrofon belum diizinkan. Izinkan lewat pengaturan browser, atau pilih berkas suara."
          : "Mikrofon tidak ditemukan. Pilih berkas suara yang sudah ada.",
      );
    } finally {
      setIsAsking(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {startedAt ? (
        <div className="flex items-center gap-4 rounded-card bg-primary-soft p-4">
          <button
            type="button"
            onClick={() => recorderRef.current?.stop()}
            className="flex min-h-13 items-center gap-2.5 rounded-button bg-action px-5 font-semibold text-on-action hover:bg-action-hover"
          >
            <Square aria-hidden size={17} fill="currentColor" strokeWidth={0} /> Selesai
          </button>
          <p className="flex items-center gap-2.5 font-semibold">
            <span aria-hidden className="size-3 animate-pulse rounded-full bg-danger" />
            <span role="status">Sedang merekam</span>
            <span aria-hidden className="tabular-nums">
              {formatDuration(elapsed)}
            </span>
          </p>
        </div>
      ) : (
        <Button variant="secondary" onClick={start} disabled={disabled} isLoading={isAsking}>
          <Mic aria-hidden size={20} /> Rekam suara
        </Button>
      )}
    </div>
  );
}
