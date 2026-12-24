import type { AgeGroup, ContentPreference, FamilyContext } from "../profile/options";
import { toWhatsAppNumber } from "../care/config.ts";

type TemplateInput = { to: string; isIslamic: boolean };
type Template = { text: (input: TemplateInput) => string; contexts?: FamilyContext[]; ages?: AgeGroup[] };

/**
 * Contoh pesan singkat. Semuanya ditulis sendiri, tanpa kutipan ayat atau hadis, dan bebas diubah pengguna.
 * Tanda "..." adalah bagian yang dilanjutkan sendiri. Jangan menulis kalimat yang membuat pengguna merasa bersalah.
 */
const TEMPLATES = {
  "terima-kasih": {
    label: "Terima kasih",
    templates: [
      { text: ({ to }) => `${to}, terima kasih sudah selalu ada buat aku.` },
      { text: ({ to }) => `${to}, terima kasih ya untuk hari ini. Aku paling senang waktu ...` },
      { text: ({ to }) => `${to}, aku baru sadar betapa banyak yang sudah dilakukan untukku. Terima kasih untuk ...` },
    ],
  },
  sayang: {
    label: "Kasih sayang",
    templates: [
      { text: ({ to }) => `${to}, aku sayang ${to}.` },
      { text: ({ to }) => `${to}, aku lagi ingat ${to}. Semoga harinya menyenangkan.` },
      { text: ({ to }) => `${to}, aku kangen. Nanti kalau pulang, aku ingin ...`, contexts: ["apart"] },
    ],
  },
  maaf: {
    label: "Permintaan maaf",
    templates: [
      { text: ({ to }) => `${to}, maaf ya soal tadi. Aku akan belajar lebih baik.` },
      { text: ({ to }) => `${to}, aku minta maaf karena ... Boleh kita bicara nanti?` },
    ],
  },
  perhatian: {
    label: "Perhatian",
    templates: [
      { text: ({ to }) => `${to}, bagaimana kabarnya hari ini?` },
      { text: ({ to }) => `${to}, sudah makan? Jangan lupa istirahat, ya.` },
      {
        text: ({ to }) => `${to}, aku baik-baik saja di sini. Hari ini aku ... ${to} bagaimana kabarnya?`,
        contexts: ["apart"],
      },
      { text: ({ to }) => `${to}, ada yang bisa aku bantu minggu ini?`, ages: ["teen", "adult", "senior"] },
    ],
  },
  doa: {
    label: "Doa",
    templates: [
      {
        text: ({ to, isIslamic }) =>
          isIslamic
            ? `${to}, semoga Allah selalu memberi kesehatan dan ketenangan untuk ${to}.`
            : `${to}, semoga selalu sehat dan tenang.`,
      },
      {
        text: ({ to, isIslamic }) =>
          isIslamic
            ? `${to}, hari ini aku mendoakan ${to}. Doakan aku juga, ya.`
            : `${to}, aku berharap semua urusan ${to} hari ini lancar.`,
      },
    ],
  },
  semangat: {
    label: "Penyemangat",
    templates: [
      { text: ({ to }) => `Semangat ya, ${to}. Aku bangga sama ${to}.` },
      { text: ({ to }) => `${to}, kalau capek, istirahat dulu. Kita hadapi bersama.` },
    ],
  },
} as const satisfies Record<string, { label: string; templates: Template[] }>;

export type MessageKind = keyof typeof TEMPLATES;

/** Pilihan jenis pesan untuk ditampilkan. */
export const MESSAGE_KINDS: Record<MessageKind, { label: string }> = TEMPLATES;

type Audience = { to: string; content: ContentPreference; familyContext: FamilyContext; ageGroup: AgeGroup };

/** Contoh pesan yang sesuai usia, kondisi keluarga, dan pilihan konten. */
export function getMessageTemplates(kind: MessageKind, { to, content, familyContext, ageGroup }: Audience): string[] {
  const templates: readonly Template[] = TEMPLATES[kind].templates;
  return templates
    .filter(({ contexts, ages }) => (contexts?.includes(familyContext) ?? true) && (ages?.includes(ageGroup) ?? true))
    .map(({ text }) => text({ to, isIslamic: content === "islamic" }));
}

export const MESSAGE_MAX = 1000;

/** Bagian "..." yang belum dilanjutkan. */
export const hasBlank = (text: string) => text.includes("...");

/** Membuka WhatsApp dengan pesan yang sudah terisi. Tanpa nomor, pengguna memilih penerimanya di WhatsApp. */
export const getWhatsAppLink = (text: string, phone?: string) =>
  `https://wa.me/${phone ? toWhatsAppNumber(phone) : ""}?text=${encodeURIComponent(text)}`;
