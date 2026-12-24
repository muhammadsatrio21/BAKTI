import { addDays, isDay } from "../../lib/dates.ts";
import { RECIPIENTS as LETTER_RECIPIENTS } from "../letters/config.ts";

/** Kuncinya harus sama dengan aturan `check` di database. */
export const CAPSULE_RECIPIENTS = { diri: { label: "Diriku nanti" }, ...LETTER_RECIPIENTS } as const;

export type CapsuleRecipient = keyof typeof CAPSULE_RECIPIENTS;

export type Capsule = {
  id: string;
  recipient: CapsuleRecipient;
  title: string;
  opens_on: string | null;
  remind: boolean;
  status: "draft" | "locked" | "opened";
  locked_at: string | null;
  opened_at: string | null;
};
/** `ready` = terkunci, tetapi tanggalnya sudah tiba. */
export type CapsuleState = Capsule["status"] | "ready";
export type CapsuleInput = Pick<Capsule, "recipient" | "title" | "remind"> & { body: string; opens_on: string };

export const TITLE_MAX = 100;
export const BODY_MAX = 6000;
const MAX_YEARS = 50;

export const EMPTY_CAPSULE: CapsuleInput = { recipient: "diri", title: "", body: "", opens_on: "", remind: true };

export const getCapsuleTitle = ({ title, recipient }: Pick<Capsule, "title" | "recipient">) =>
  title.trim() || `Kapsul untuk ${CAPSULE_RECIPIENTS[recipient].label}`;

/** `today` harus berasal dari jam server, bukan jam perangkat. */
export const getCapsuleState = ({ status, opens_on }: Pick<Capsule, "status" | "opens_on">, today: string) =>
  status === "locked" && opens_on !== null && opens_on <= today ? "ready" : status;

/** Tanggal yang sama setelah sekian bulan. 31 Agustus ditambah 6 bulan menjadi hari terakhir Februari. */
export function addMonths(day: string, months: number) {
  const [year, month, date] = day.split("-").map(Number);
  const lastDate = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(date, lastDate))).toISOString().slice(0, 10);
}

export const getDateLimits = (today: string) => ({ min: addDays(today, 1), max: addMonths(today, MAX_YEARS * 12) });

export const DATE_SHORTCUTS = [
  { months: 1, label: "1 bulan" },
  { months: 6, label: "6 bulan" },
  { months: 12, label: "1 tahun" },
  { months: 60, label: "5 tahun" },
];

/** Aturan yang berlaku juga untuk draf. */
export function validateDraft({ title, body, opens_on }: Pick<CapsuleInput, "title" | "body" | "opens_on">) {
  if (title.length > TITLE_MAX) return `Judul maksimal ${TITLE_MAX} huruf.`;
  if (body.length > BODY_MAX) return `Pesan maksimal ${BODY_MAX} huruf. Sekarang ${body.length} huruf.`;
  if (opens_on && !isDay(opens_on)) return "Pilih tanggal yang benar.";
}

/** Yang masih kurang sebelum kapsul bisa dikunci. Database memeriksa lagi di lock_capsule. */
export function validateLock({ body, opens_on }: Pick<CapsuleInput, "body" | "opens_on">, today: string) {
  const { min, max } = getDateLimits(today);
  if (!body.trim()) return "Tulis pesanmu dulu sebelum mengunci kapsul.";
  if (!opens_on) return "Pilih tanggal kapsul ini boleh dibuka.";
  if (opens_on < min || opens_on > max) return `Pilih tanggal mulai besok, paling lama ${MAX_YEARS} tahun lagi.`;
}

/** Sisa waktu dalam kata, misalnya "2 tahun 3 bulan lagi" atau "12 hari lagi". */
export function describeWait(opensOn: string, today: string) {
  if (opensOn <= today) return "Siap dibuka";
  let months = 0;
  while (addMonths(today, months + 1) <= opensOn) months += 1;
  if (months === 0) {
    const days = Math.round((Date.parse(opensOn) - Date.parse(today)) / 86_400_000);
    return days === 1 ? "Dibuka besok" : `${days} hari lagi`;
  }
  const years = Math.floor(months / 12);
  const parts = [years && `${years} tahun`, months % 12 && `${months % 12} bulan`].filter(Boolean);
  return `${parts.join(" ")} lagi`;
}
