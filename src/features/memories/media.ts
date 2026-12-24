import { AUDIO_MAX_MS, AUDIO_TYPES, FILE_MAX_BYTES, getBaseType, getPeaks, type NewFile } from "./config";

/** Berkas yang siap diunggah beserta keterangannya. Semua pengolahan terjadi di perangkat pengguna. */
export type PreparedFile = { info: NewFile; data: Blob };

const PHOTO_SIZE = 1600;
const THUMBNAIL_SIZE = 720;
/** Foto kamera HP bisa besar, tetapi hasil akhirnya selalu dikecilkan. */
export const PHOTO_INPUT_MAX_BYTES = 40 * 1024 * 1024;

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

async function drawPhoto(image: ImageBitmap, role: "utama" | "kecil", longest: number): Promise<PreparedFile> {
  const scale = Math.min(1, longest / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas tidak tersedia");
  // Gambar transparan diberi latar putih supaya tidak menjadi hitam pada JPEG.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  let data = await toBlob(canvas, "image/webp", 0.82);
  // Safari belum bisa membuat WebP dan mengembalikan PNG, jadi dipakai JPEG.
  if (data?.type !== "image/webp") data = await toBlob(canvas, "image/jpeg", 0.85);
  if (!data) throw new Error("Foto gagal diolah");
  return {
    data,
    info: { role, mime: data.type, width: canvas.width, height: canvas.height, duration_ms: null, peaks: null },
  };
}

/** Mengecilkan foto. Menggambar ulang juga membuang data tersembunyi seperti lokasi pengambilan. */
export async function preparePhoto(file: File): Promise<PreparedFile[] | { error: string }> {
  if (file.size > PHOTO_INPUT_MAX_BYTES) return { error: "Foto ini terlalu besar. Pilih foto di bawah 40 MB." };
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return { error: "Foto ini belum bisa dibaca di perangkatmu. Coba foto berformat JPG, PNG, atau WebP." };
  }
  try {
    return [await drawPhoto(image, "utama", PHOTO_SIZE), await drawPhoto(image, "kecil", THUMBNAIL_SIZE)];
  } catch {
    return { error: "Foto belum bisa diolah. Coba foto lain." };
  } finally {
    image.close();
  }
}

/** Memeriksa berkas suara, lalu menghitung lama dan gelombangnya dari suara aslinya. */
export async function prepareAudio(file: Blob): Promise<PreparedFile[] | { error: string }> {
  const mime = AUDIO_TYPES[getBaseType(file.type)];
  if (!mime) return { error: "Pilih berkas suara MP3, M4A, OGG, atau WebM." };
  if (file.size > FILE_MAX_BYTES) return { error: "Berkas suara maksimal 10 MB." };

  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    const duration = Math.max(1, Math.round(audio.duration * 1000));
    if (duration > AUDIO_MAX_MS) return { error: "Rekaman maksimal 30 menit." };
    return [
      {
        data: file,
        info: {
          role: "utama",
          mime,
          width: null,
          height: null,
          duration_ms: duration,
          peaks: getPeaks(audio.getChannelData(0)),
        },
      },
    ];
  } catch {
    return { error: "Berkas suara ini belum bisa dibaca di perangkatmu. Coba berkas lain." };
  } finally {
    void context.close();
  }
}

/** Mengirim berkas langsung ke penyimpanan pribadi. */
export async function uploadFile(url: string, { data, info }: PreparedFile): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": info.mime, "Cache-Control": "max-age=3600" },
      body: await data.arrayBuffer(),
    });
    return response.ok;
  } catch {
    return false;
  }
}
