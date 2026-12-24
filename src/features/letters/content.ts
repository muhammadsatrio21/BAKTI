/**
 * Isi surat disimpan sebagai data terstruktur, bukan HTML. Dengan begitu tidak ada kode dari luar
 * yang bisa ikut tersimpan lalu berjalan di halaman (XSS).
 */

export type Span = { text: string; bold?: true; italic?: true; underline?: true };
export type Block = { type: "paragraph" | "item"; spans: Span[] };
export type LetterContent = Block[];

export const BODY_MAX = 6000;
const MAX_BLOCKS = 1000;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** Membaca isi dari browser atau database. Bagian yang bentuknya tidak dikenal dibuang. */
export function parseContent(value: unknown): LetterContent {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_BLOCKS)
    .filter(isRecord)
    .map(({ type, spans }) => ({
      type: type === "item" ? "item" : "paragraph",
      spans: (Array.isArray(spans) ? spans : [])
        .filter(isRecord)
        .filter(({ text }) => typeof text === "string" && text !== "")
        .map(({ text, bold, italic, underline }) => ({
          text: text as string,
          ...(bold === true && { bold }),
          ...(italic === true && { italic }),
          ...(underline === true && { underline }),
        })),
    }));
}

export const fromParagraphs = (paragraphs: string[]): LetterContent =>
  paragraphs.map((text) => ({ type: "paragraph", spans: text ? [{ text }] : [] }));

export const toPlainText = (content: LetterContent) =>
  content
    .map(({ type, spans }) => (type === "item" ? "• " : "") + spans.map(({ text }) => text).join(""))
    .join("\n")
    .trim();

/** Mengelompokkan butir yang berurutan menjadi satu daftar, untuk ditampilkan. */
export function groupBlocks(content: LetterContent): { type: Block["type"]; blocks: Block[] }[] {
  const groups: { type: Block["type"]; blocks: Block[] }[] = [];
  for (const block of content) {
    const last = groups.at(-1);
    if (block.type === "item" && last?.type === "item") last.blocks.push(block);
    else groups.push({ type: block.type, blocks: [block] });
  }
  return groups;
}
