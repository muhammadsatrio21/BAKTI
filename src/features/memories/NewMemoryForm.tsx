"use client";

import { FileAudio, ImagePlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type SubmitEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FieldError } from "@/components/ui/FieldError";
import { FormAlert } from "@/components/ui/FormAlert";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { createMemory, discardMemory, finishMemory } from "./actions";
import { AudioPlayer } from "./AudioPlayer";
import { MEMORY_KINDS, validateDetails, type DetailErrors, type MemoryDetails, type MemoryKind } from "./config";
import { prepareAudio, preparePhoto, uploadFile, type PreparedFile } from "./media";
import { MemoryFields } from "./MemoryFields";
import { VoiceRecorder } from "./VoiceRecorder";

type NewMemoryFormProps = {
  today: string;
  initialKind: MemoryKind;
  canStoreMedia: boolean;
  /** Akun anak mendapat pesan yang mengarah ke wali. */
  isChild: boolean;
};

type Media = { kind: MemoryKind; files: PreparedFile[]; previewUrl: string };
type Errors = DetailErrors & { media?: string; consent?: string };

const PICK =
  "relative flex min-h-13.5 cursor-pointer items-center justify-center gap-2 rounded-button border border-input-line px-6 py-3 text-center font-heading font-semibold text-link transition-colors hover:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action";

export function NewMemoryForm({ today, initialKind, canStoreMedia, isChild }: NewMemoryFormProps) {
  const router = useRouter();
  const [kind, setKind] = useState<MemoryKind>(canStoreMedia ? initialKind : "catatan");
  const [details, setDetails] = useState<MemoryDetails>({
    category: "keluarga",
    title: "",
    body: "",
    happened_on: today,
  });
  const [media, setMedia] = useState<Media>();
  const [hasConsent, setHasConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string>();
  const [isPreparing, setIsPreparing] = useState(false);
  const [progress, setProgress] = useState<string>();
  const current = media?.kind === kind ? media : undefined;

  useEffect(() => () => void (media && URL.revokeObjectURL(media.previewUrl)), [media]);

  async function prepare(file: Blob) {
    setErrors((found) => ({ ...found, media: undefined }));
    setIsPreparing(true);
    const files = kind === "foto" ? await preparePhoto(file as File) : await prepareAudio(file);
    setIsPreparing(false);
    if ("error" in files) return setErrors((found) => ({ ...found, media: files.error }));
    setMedia({ kind, files, previewUrl: URL.createObjectURL(files[0].data) });
  }

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Dikosongkan supaya berkas yang sama bisa dipilih lagi setelah gagal.
    event.target.value = "";
    if (file) void prepare(file);
  }

  function validate(): Errors {
    const found: Errors = validateDetails(details, kind, today);
    if (kind !== "catatan") {
      if (!current) found.media = kind === "foto" ? "Pilih foto dulu." : "Rekam atau pilih suara dulu.";
      if (!hasConsent) found.consent = "Centang dulu untuk melanjutkan.";
    }
    return found;
  }

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    setError(undefined);
    if (Object.keys(found).length > 0) return;

    setProgress("Menyimpan...");
    const problem = await store();
    if (problem) {
      setProgress(undefined);
      setError(problem);
    }
  }

  /** Mengembalikan pesan jika gagal. Jika berhasil, halaman berpindah ke kenangan yang baru. */
  async function store(): Promise<string | undefined> {
    const id = crypto.randomUUID();
    const files = current?.files ?? [];
    try {
      const created = await createMemory(id, { kind, details, hasConsent, files: files.map(({ info }) => info) });
      if (created.fieldErrors) setErrors(created.fieldErrors);
      if (!created.uploads) return created.error ?? "Periksa lagi isianmu.";

      if (files.length > 0) {
        setProgress("Mengunggah...");
        const results = await Promise.all(
          created.uploads.map(({ role, url }) => {
            const file = files.find(({ info }) => info.role === role);
            return file ? uploadFile(url, file) : false;
          }),
        );
        if (results.includes(false)) {
          await discardMemory(id);
          return "Unggahan terputus. Periksa koneksi internetmu, lalu simpan lagi.";
        }
        const finished = await finishMemory(id);
        if (finished.error) return finished.error;
      }
      router.push(`/family/memories/${id}?tersimpan=1`);
    } catch {
      return "Belum bisa menyimpan. Periksa koneksi internetmu, lalu coba lagi.";
    }
  }

  const isSaving = progress !== undefined;
  return (
    <form onSubmit={save} noValidate className="space-y-5">
      {canStoreMedia ? (
        <SegmentedControl
          name="kind"
          label="Jenis kenangan"
          options={MEMORY_KINDS}
          value={kind}
          disabled={isSaving || isPreparing}
          onChange={(value) => {
            setKind(value as MemoryKind);
            setErrors({});
          }}
        />
      ) : (
        <FormAlert tone="notice">
          {isChild
            ? "Kamu bisa menulis catatan. Foto dan suara bisa dipakai setelah walimu mengizinkannya di halaman Keluarga."
            : "Foto dan suara belum bisa dipakai di akun ini."}
        </FormAlert>
      )}

      {kind !== "catatan" && (
        <div role="group" aria-label={MEMORY_KINDS[kind].label} className="space-y-3">
          {current && kind === "foto" && (
            // eslint-disable-next-line @next/next/no-img-element -- pratinjau dari perangkat sendiri
            <img
              src={current.previewUrl}
              alt="Foto yang dipilih"
              className="mx-auto max-h-80 max-w-full animate-fade-in rounded-card"
            />
          )}
          {current && kind === "suara" && (
            <div className="rounded-card bg-primary-soft p-4">
              <AudioPlayer
                key={current.previewUrl}
                url={current.previewUrl}
                durationMs={current.files[0].info.duration_ms ?? 1}
                peaks={current.files[0].info.peaks ?? []}
                label="rekaman ini"
              />
            </div>
          )}
          <div className={kind === "suara" ? "grid gap-3 sm:grid-cols-2 sm:items-start" : ""}>
            {kind === "suara" && <VoiceRecorder disabled={isSaving || isPreparing} onRecorded={prepare} />}
            <label className={PICK}>
              <input
                type="file"
                accept={kind === "foto" ? "image/*" : "audio/*,.m4a,.mp3,.ogg,.opus"}
                onChange={pick}
                disabled={isSaving || isPreparing}
                aria-describedby="media-info"
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {isPreparing ? (
                <LoadingIndicator size={20} />
              ) : kind === "foto" ? (
                <ImagePlus aria-hidden size={20} />
              ) : (
                <FileAudio aria-hidden size={20} />
              )}
              {kind === "foto" ? (current ? "Ganti foto" : "Pilih foto") : "Pilih berkas suara"}
            </label>
          </div>
          <FieldError id="media-error" message={errors.media} />
          <p id="media-info" className="text-sm text-muted">
            {kind === "foto"
              ? "Foto dikecilkan dulu di perangkatmu, dan data lokasinya dibuang."
              : "Rekaman langsung paling lama 10 menit. Berkas suara paling besar 10 MB."}
          </p>
        </div>
      )}

      <MemoryFields
        kind={kind}
        value={details}
        errors={errors}
        today={today}
        onChange={(change) => setDetails((value) => ({ ...value, ...change }))}
      />

      {kind !== "catatan" && (
        <Checkbox
          name="consent"
          checked={hasConsent}
          error={errors.consent}
          onChange={(event) => setHasConsent(event.target.checked)}
        >
          Orang di {kind === "foto" ? "foto" : "rekaman"} ini tidak keberatan disimpan. Untuk anak-anak, orang tua atau
          walinya sudah mengizinkan.
        </Checkbox>
      )}

      {error && <FormAlert tone="error">{error}</FormAlert>}
      <Button type="submit" isLoading={isSaving} loadingText={progress} disabled={isPreparing}>
        Simpan kenangan
      </Button>
    </form>
  );
}
