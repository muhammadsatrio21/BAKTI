"use client";

import { ImageUp, RefreshCw, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useToast } from "@/components/ui/Toast";
import { preparePhoto } from "@/features/memories/media";
import { createProof, submitProof } from "./actions";
import { PROOF_MAX_BYTES } from "./config";

type Picked = { data: Blob; previewUrl: string };

const FAILED = "Tidak dapat mengunggah bukti. Silakan coba kembali.";
const TOOL =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50";

/** Mengirim berkas langsung ke penyimpanan pribadi. XMLHttpRequest dipakai karena fetch tidak melaporkan kemajuan. */
const upload = (url: string, data: Blob, onProgress: (percent: number) => void) =>
  new Promise<boolean>((resolve) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("Content-Type", data.type);
    request.upload.onprogress = ({ loaded, total }) => onProgress(Math.round((loaded / total) * 100));
    request.onload = () => resolve(request.status >= 200 && request.status < 300);
    request.onerror = () => resolve(false);
    request.send(data);
  });

/** Memilih, melihat, mengganti, dan mengirim gambar bukti pembayaran. */
export function ProofUploader({ orderId, isSimulation }: { orderId: string; isSimulation: boolean }) {
  const router = useRouter();
  const showToast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked>();
  const [isPreparing, setIsPreparing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number>();
  const [error, setError] = useState<string>();
  const [hasFailed, setHasFailed] = useState(false);
  const isBusy = isPreparing || progress !== undefined;

  useEffect(() => () => void (picked && URL.revokeObjectURL(picked.previewUrl)), [picked]);

  /** Gambar dikecilkan di perangkat, dan data lokasinya ikut terbuang. */
  async function pick(file: File | undefined) {
    if (!file || isBusy) return;
    setError(undefined);
    setHasFailed(false);
    if (!file.type.startsWith("image/")) return setError("Pilih gambar JPG, PNG, atau WebP.");
    setIsPreparing(true);
    const prepared = await preparePhoto(file);
    setIsPreparing(false);
    if ("error" in prepared) return setError(prepared.error);
    const { data } = prepared[0];
    if (data.size > PROOF_MAX_BYTES) return setError("Gambar ini masih terlalu besar. Pilih gambar di bawah 5 MB.");
    setPicked({ data, previewUrl: URL.createObjectURL(data) });
  }

  function change(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Dikosongkan supaya berkas yang sama bisa dipilih lagi setelah gagal.
    event.target.value = "";
    void pick(file);
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    void pick(event.dataTransfer.files[0]);
  }

  async function send() {
    if (!picked) return setError("Pilih gambar buktinya dulu.");
    setError(undefined);
    setHasFailed(false);
    setProgress(0);
    const problem = await store(picked.data);
    setProgress(undefined);
    if (problem) {
      setHasFailed(true);
      return setError(problem);
    }
    showToast("Bukti pembayaran terkirim");
    window.scrollTo({ top: 0 });
    router.refresh();
  }

  async function store(data: Blob): Promise<string | undefined> {
    const id = crypto.randomUUID();
    try {
      const created = await createProof(orderId, id, data.type);
      if (!created.url) return created.error ?? FAILED;
      if (!(await upload(created.url, data, setProgress))) return FAILED;
      return (await submitProof(id)).error;
    } catch {
      return FAILED;
    }
  }

  return (
    <section aria-labelledby="unggah-bukti" className="space-y-4">
      <div>
        <h2 id="unggah-bukti" className="font-heading text-lg font-semibold">
          Unggah bukti pembayaran
        </h2>
        {isSimulation && <p className="mt-0.5 text-muted">Untuk mencoba, gambar apa pun boleh dipakai.</p>}
      </div>

      <input
        ref={input}
        id="proof"
        type="file"
        accept="image/*"
        onChange={change}
        disabled={isBusy}
        aria-label="Pilih gambar bukti"
        className="peer sr-only"
      />
      {picked ? (
        <div className="animate-fade-in rounded-card border border-line bg-surface p-4 shadow-card">
          {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau dari perangkat sendiri */}
          <img src={picked.previewUrl} alt="Bukti yang dipilih" className="mx-auto max-h-80 max-w-full rounded-input" />
          <div className="mt-2 flex flex-wrap justify-center gap-x-4">
            <button type="button" disabled={isBusy} onClick={() => input.current?.click()} className={TOOL}>
              <RefreshCw aria-hidden size={18} /> Ganti
            </button>
            <button type="button" disabled={isBusy} onClick={() => setPicked(undefined)} className={TOOL}>
              <Trash2 aria-hidden size={18} /> Hapus
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor="proof"
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={drop}
          className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-card border border-dashed px-4 py-6 text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action hover:bg-primary-soft ${
            isDragging ? "border-action bg-primary-soft" : "border-input-line bg-surface"
          }`}
        >
          {isPreparing ? <LoadingIndicator size={28} /> : <ImageUp aria-hidden size={28} strokeWidth={1.6} className="text-link" />}
          <span className="font-semibold">{isPreparing ? "Menyiapkan gambar" : "Pilih foto atau tangkapan layar"}</span>
          <span className="text-sm text-muted">
            JPG, PNG, atau WebP<span className="hidden pointer-fine:inline">, bisa juga ditarik ke sini</span>
          </span>
        </label>
      )}

      {progress !== undefined && (
        <div>
          <ProgressBar percent={progress} label="Mengunggah bukti" />
          <p className="mt-1.5 text-sm text-muted tabular-nums">Mengunggah {progress}%</p>
        </div>
      )}
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <Button onClick={send} disabled={isPreparing} isLoading={progress !== undefined} loadingText="Mengirim">
        {hasFailed && picked ? "Coba lagi" : "Kirim bukti pembayaran"}
      </Button>
      <p className="text-center text-sm text-muted">Buktimu tersimpan pribadi dan hanya dibuka pengelola untuk memeriksa.</p>
    </section>
  );
}
