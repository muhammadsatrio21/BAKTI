import type { AgeGroup, FamilyContext } from "../profile/options";
import { BODY_MAX, toPlainText, type LetterContent } from "./content.ts";

/** Kuncinya harus sama dengan aturan `check` di database. */
export const RECIPIENTS = {
  ibu: { label: "Ibu" },
  ayah: { label: "Ayah" },
  keduanya: { label: "Ayah dan Ibu" },
  wali: { label: "Wali" },
  keluarga: { label: "Keluarga" },
} as const;

export const LETTER_STATUSES = {
  draft: { label: "Draf", tab: "draf" },
  saved: { label: "Tersimpan", tab: "tersimpan" },
} as const;

export type Recipient = keyof typeof RECIPIENTS;
export type LetterStatus = keyof typeof LETTER_STATUSES;

export type LetterSummary = {
  id: string;
  recipient: Recipient;
  title: string;
  status: LetterStatus;
  updated_at: string;
};
export type Letter = LetterSummary & { content: LetterContent; body: string };

export const TITLE_MAX = 100;

export const getLetterTitle = ({ title, recipient }: Pick<Letter, "title" | "recipient">) =>
  title.trim() || `Surat untuk ${RECIPIENTS[recipient].label}`;

/** Lansia lebih sering menulis untuk anak cucu, jadi pilihan Keluarga didahulukan. */
export const getDefaultRecipient = (ageGroup: AgeGroup): Recipient => (ageGroup === "senior" ? "keluarga" : "ibu");

export function validateLetter(title: string, content: LetterContent): string | undefined {
  const { length } = toPlainText(content);
  if (title.length > TITLE_MAX) return `Judul maksimal ${TITLE_MAX} huruf.`;
  if (length > BODY_MAX) return `Isi surat maksimal ${BODY_MAX} huruf. Sekarang ${length} huruf.`;
}

type TemplateInput = { to: string; isIslamic: boolean };
type Template = {
  label: string;
  title: (to: string) => string;
  /** Tanda "..." adalah bagian yang dilanjutkan sendiri oleh pengguna. */
  body: (input: TemplateInput) => string[];
  /** Versi yang lebih pendek untuk anak. */
  short?: (input: TemplateInput) => string[];
};

export const TEMPLATES = {
  kosong: { label: "Mulai dari kosong", title: () => "", body: () => [] },
  "terima-kasih": {
    label: "Terima kasih",
    title: (to) => `Terima kasih, ${to}`,
    body: ({ to, isIslamic }) => [
      `Untuk ${to},`,
      "Ada banyak hal yang sering kuterima tanpa sempat kuucapkan terima kasih. Salah satunya, ...",
      "Hal itu berarti bagiku karena ...",
      isIslamic ? "Terima kasih. Semoga Allah membalas setiap kebaikan itu." : "Terima kasih untuk semuanya.",
    ],
    short: ({ to }) => [`${to}, terima kasih sudah ...`, "Aku senang karena ..."],
  },
  maaf: {
    label: "Permintaan maaf",
    title: (to) => `Maaf, ${to}`,
    body: ({ to }) => [
      `Untuk ${to},`,
      "Aku ingin meminta maaf karena ...",
      "Aku mengerti hal itu mungkin membuat ...",
      "Mulai sekarang aku akan berusaha ...",
    ],
    short: ({ to }) => [`${to}, maaf ya, aku sudah ...`, "Lain kali aku akan ..."],
  },
  sayang: {
    label: "Kasih sayang",
    title: (to) => `Aku sayang ${to}`,
    body: ({ to }) => [
      `Untuk ${to},`,
      "Hal yang paling kusukai saat kita bersama adalah ...",
      "Kenangan yang selalu kuingat adalah ...",
      "Aku mungkin jarang mengatakannya, tetapi aku sayang sekali.",
    ],
    short: ({ to }) => [`${to}, aku sayang sekali.`, "Aku paling suka waktu kita ..."],
  },
  doa: {
    label: "Doa dan harapan",
    title: (to) => `Doa untuk ${to}`,
    body: ({ to, isIslamic }) => [
      `Untuk ${to},`,
      `Semoga ${isIslamic ? "Allah memberi" : "selalu ada"} kesehatan, ketenangan, dan umur yang penuh kebaikan.`,
      "Harapanku untuk kita sekeluarga adalah ...",
    ],
    short: ({ to, isIslamic }) => [
      isIslamic ? `Semoga Allah selalu menjaga ${to}.` : `Semoga ${to} selalu sehat.`,
      "Aku juga berharap ...",
    ],
  },
  kenangan: {
    label: "Surat kenangan",
    title: (to) => `Mengenang ${to}`,
    body: ({ to, isIslamic }) => [
      `Untuk ${to},`,
      "Hari ini aku teringat saat ...",
      "Hal yang ingin kuteruskan darimu adalah ...",
      ...(isIslamic ? ["Semoga Allah menyayangi dan mengampunimu."] : []),
    ],
    short: () => ["Aku ingat waktu kita ...", "Aku rindu ..."],
  },
} as const satisfies Record<string, Template>;

export type TemplateId = keyof typeof TEMPLATES;

/** Surat kenangan hanya muncul, dan didahulukan, jika orang tua sudah wafat. */
export function getTemplateIds(familyContext: FamilyContext): TemplateId[] {
  const others = (Object.keys(TEMPLATES) as TemplateId[]).filter((id) => id !== "kenangan");
  return familyContext === "passed" ? ["kenangan", ...others.filter((id) => id !== "maaf"), "maaf"] : others;
}

export function buildTemplate(id: TemplateId, recipient: Recipient, options: { isIslamic: boolean; isChild: boolean }) {
  const template: Template = TEMPLATES[id];
  const to = RECIPIENTS[recipient].label;
  const write = (options.isChild && template.short) || template.body;
  return { title: template.title(to), paragraphs: write({ to, isIslamic: options.isIslamic }) };
}
