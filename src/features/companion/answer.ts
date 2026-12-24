const MARK = "LIHAT:";

/**
 * Memisahkan jawaban dari baris terakhir "LIHAT: id, id" yang berisi halaman BHAKTI terkait.
 * Aman dipakai selama jawaban masih datang sedikit demi sedikit.
 */
export function splitAnswer(raw: string): { text: string; refs: string[] } {
  const at = raw.lastIndexOf(`\n${MARK}`);
  if (at >= 0) {
    const refs = raw
      .slice(at + 1 + MARK.length)
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    return { text: clean(raw.slice(0, at)), refs: [...new Set(refs)].slice(0, 3) };
  }
  // Baris yang baru sebagian datang, misalnya "\nLIH", ditahan supaya tidak sempat terlihat.
  const last = raw.lastIndexOf("\n");
  const line = raw.slice(last + 1);
  return { text: clean(last >= 0 && line && MARK.startsWith(line) ? raw.slice(0, last) : raw), refs: [] };
}

/** Jawaban ditampilkan sebagai teks biasa, jadi tanda tebal dan judul dibuang. */
const clean = (text: string) =>
  text
    .replace(/\*\*/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*\*\s+/gm, "- ")
    .trim();
