import { BookOpen, HandHelping, MapPinned, Sparkles, UsersRound, Utensils, type LucideIcon } from "lucide-react";
import type { ContentPreference } from "@/features/profile/options";
import { normalizeCode } from "../family/consent.ts";

/** Pilihan di berkas ini harus sama dengan aturan `check` di database (family_room.sql). */
export const RELATIONS = {
  ayah: { label: "Ayah" },
  ibu: { label: "Ibu" },
  anak: { label: "Anak" },
  saudara: { label: "Saudara" },
  kakek: { label: "Kakek" },
  nenek: { label: "Nenek" },
  lainnya: { label: "Lainnya" },
} as const;

export type Relation = keyof typeof RELATIONS;

export const ACTIVITY_KINDS = {
  kumpul: { label: "Berkumpul", Icon: UsersRound, example: "Misalnya ngobrol santai bersama" },
  makan: { label: "Makan bersama", Icon: Utensils, example: "Misalnya makan malam di rumah" },
  ibadah: { label: "Ibadah bersama", Icon: BookOpen, example: "Misalnya salat Magrib berjamaah" },
  jalan: { label: "Bepergian", Icon: MapPinned, example: "Misalnya berkunjung ke rumah Nenek" },
  bantu: { label: "Beres rumah", Icon: HandHelping, example: "Misalnya merapikan halaman" },
  lainnya: { label: "Lainnya", Icon: Sparkles, example: "Misalnya ulang tahun Ibu" },
} as const satisfies Record<string, { label: string; Icon: LucideIcon; example: string }>;

export type ActivityKind = keyof typeof ACTIVITY_KINDS;

export const getActivityKinds = (content: ContentPreference) =>
  (Object.keys(ACTIVITY_KINDS) as ActivityKind[]).filter((kind) => kind !== "ibadah" || content === "islamic");

/** Contoh kalimat apresiasi. Pengguna bebas mengubahnya sebelum mengirim. */
export const APPRECIATION_IDEAS = [
  "Terima kasih sudah membantu hari ini.",
  "Senang melihat usahamu.",
  "Semangat, kami mendukungmu.",
  "Terima kasih sudah bersabar.",
];

export const APPRECIATION_MAX = 200;

const between = (min: number, max: number, empty: string, long: string) => (value: string) => {
  const { length } = value.trim();
  return length < min ? empty : length > max ? long : undefined;
};

export const validateFamilyName = between(2, 40, "Isi nama ruang, minimal 2 huruf.", "Nama ruang maksimal 40 huruf.");
export const validateTitle = between(2, 80, "Isi judul, minimal 2 huruf.", "Judul maksimal 80 huruf.");
export const validateNote = between(0, 300, "", "Catatan maksimal 300 huruf.");
export const validateAppreciation = between(
  2,
  APPRECIATION_MAX,
  "Tulis apresiasi, minimal 2 huruf.",
  `Apresiasi maksimal ${APPRECIATION_MAX} huruf.`,
);

export const validateRelation = (value: string) => (Object.hasOwn(RELATIONS, value) ? undefined : "Pilih hubunganmu.");

export const validateTarget = (value: string) =>
  /^\d{1,3}$/.test(value.trim()) && Number(value) >= 1 && Number(value) <= 100 ? undefined : "Isi angka 1 sampai 100.";

export const validateFamilyCode = (value: string) =>
  normalizeCode(value).length === 8 ? undefined : "Kode terdiri dari 8 huruf atau angka.";
