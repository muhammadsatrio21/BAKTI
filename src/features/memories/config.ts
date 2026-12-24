import { isDay } from "../../lib/dates.ts";

/** Kuncinya harus sama dengan aturan `check` di database. */
export const MEMORY_KINDS = {
  foto: { label: "Foto" },
  suara: { label: "Suara" },
  catatan: { label: "Catatan" },
} as const;

export const MEMORY_CATEGORIES = {
  keluarga: { label: "Kenangan keluarga" },
  nasihat: { label: "Nasihat" },
  cerita: { label: "Cerita" },
} as const;

export type MemoryKind = keyof typeof MEMORY_KINDS;
export type MemoryCategory = keyof typeof MEMORY_CATEGORIES;

export type MemoryFile = {
  role: "utama" | "kecil";
  path: string;
  mime: string;
  size_bytes: number | null;
  width: number | null;
  height: number | null;
  duration_ms: number | null;
  peaks: number[] | null;
};

export type Memory = {
  id: string;
  kind: MemoryKind;
  category: MemoryCategory;
  title: string;
  body: string;
  happened_on: string;
  is_favorite: boolean;
};

export type MemoryDetails = Pick<Memory, "category" | "title" | "body" | "happened_on">;

/** Keterangan berkas yang dikirim sebelum mengunggah. */
export type NewFile = Omit<MemoryFile, "path" | "size_bytes">;

export const TITLE_MAX = 100;
export const BODY_MAX = 5000;
export const FILE_MAX_BYTES = 10 * 1024 * 1024;
export const AUDIO_MAX_MS = 30 * 60 * 1000;
export const RECORDING_MAX_MS = 10 * 60 * 1000;
export const PEAK_COUNT = 48;

/** Nama jenis berkas berbeda-beda di tiap browser, jadi disamakan dulu. */
export const AUDIO_TYPES: Record<string, string> = {
  "audio/webm": "audio/webm",
  "audio/mp4": "audio/mp4",
  "audio/x-m4a": "audio/mp4",
  "audio/m4a": "audio/mp4",
  "audio/mpeg": "audio/mpeg",
  "audio/mp3": "audio/mpeg",
  "audio/ogg": "audio/ogg",
  // Pesan suara WhatsApp (.opus) isinya OGG, tetapi namanya berbeda di sebagian HP.
  "audio/opus": "audio/ogg",
  "application/ogg": "audio/ogg",
};
export const IMAGE_TYPES = ["image/webp", "image/jpeg"];

export const getBaseType = (type: string) => type.split(";")[0].trim().toLowerCase();

export const getMemoryTitle = ({ title, kind }: Pick<Memory, "title" | "kind">) =>
  title.trim() || { foto: "Foto kenangan", suara: "Rekaman suara", catatan: "Catatan kenangan" }[kind];

export type DetailErrors = Partial<Record<"title" | "body" | "happened_on", string>>;

export function validateDetails(details: MemoryDetails, kind: MemoryKind, today: string): DetailErrors {
  const errors: DetailErrors = {};
  if (details.title.length > TITLE_MAX) errors.title = `Judul maksimal ${TITLE_MAX} huruf.`;
  if (kind === "catatan" && !details.body.trim()) errors.body = "Tulis kenanganmu dulu.";
  else if (details.body.length > BODY_MAX) errors.body = `Catatan maksimal ${BODY_MAX} huruf.`;
  if (!isMemoryDay(details.happened_on)) errors.happened_on = "Pilih tanggal kenangan ini.";
  else if (details.happened_on > today) errors.happened_on = "Pilih tanggal hari ini atau sebelumnya.";
  return errors;
}

/** Foto lama boleh bertanggal sebelum tahun 2000. */
export const isMemoryDay = (value: unknown): value is string =>
  typeof value === "string" &&
  value >= "1900-01-01" &&
  isDay(value.replace(/^19/, "20")) &&
  new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);

/** 157000 ditampilkan sebagai "2:37". */
export function formatDuration(ms: number) {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export const formatMegabytes = (bytes: number) =>
  `${(bytes / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;

/** Tinggi gelombang 0 sampai 100, dihitung dari suara aslinya. */
export function getPeaks(samples: Float32Array, count = PEAK_COUNT): number[] {
  const size = Math.max(1, Math.floor(samples.length / count));
  const loudness = Array.from({ length: count }, (_, index) => {
    let sum = 0;
    const start = index * size;
    const end = Math.min(samples.length, start + size);
    for (let at = start; at < end; at++) sum += samples[at] ** 2;
    return end > start ? Math.sqrt(sum / (end - start)) : 0;
  });
  const loudest = Math.max(...loudness);
  return loudness.map((value) => (loudest > 0 ? Math.round((value / loudest) * 100) : 0));
}

/** Mengelompokkan kenangan yang sudah urut tanggal menjadi linimasa per tahun. */
export function groupByYear<T extends Pick<Memory, "happened_on">>(memories: T[]): { year: string; items: T[] }[] {
  const groups: { year: string; items: T[] }[] = [];
  for (const memory of memories) {
    const year = memory.happened_on.slice(0, 4);
    const last = groups.at(-1);
    if (last?.year === year) last.items.push(memory);
    else groups.push({ year, items: [memory] });
  }
  return groups;
}
