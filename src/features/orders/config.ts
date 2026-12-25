import type { ProgramKind } from "../programs/config.ts";

/** Kuncinya harus sama dengan aturan `check` di database. */
export const DEDICATIONS = {
  none: { label: "Tanpa mencantumkan nama" },
  self: { label: "Diri sendiri" },
  father: { label: "Ayah" },
  mother: { label: "Ibu" },
  parents: { label: "Ayah & Ibu" },
  other: { label: "Lainnya" },
} as const;

export const METHODS = {
  qris: { label: "QRIS" },
  bank_transfer: { label: "Transfer Bank" },
} as const;

export const STATUSES = {
  pending_payment: { label: "Menunggu pembayaran" },
  proof_submitted: { label: "Bukti pembayaran dikirim" },
  under_review: { label: "Sedang diverifikasi" },
  verified: { label: "Pembayaran berhasil" },
  rejected: { label: "Bukti perlu diperbaiki" },
  cancelled: { label: "Dibatalkan" },
} as const;

export type Dedication = keyof typeof DEDICATIONS;
export type PaymentMethod = keyof typeof METHODS;
export type OrderStatus = keyof typeof STATUSES;

export type Order = {
  id: string;
  code: string;
  program_id: string;
  kind: ProgramKind;
  option_id: string;
  quantity: number;
  unit_price: number;
  total: number;
  dedication: Dedication;
  dedication_name: string | null;
  method: PaymentMethod;
  status: OrderStatus;
  /** Belum ada uang yang berpindah. Ditentukan database saat pesanan dibuat. */
  is_simulation: boolean;
  review_note: string | null;
  distribution: "awaiting_distribution" | "distributed" | null;
  distributed_on: string | null;
  created_at: string;
  option: { title: string; unit: string; image: string | null };
  program: { title: string; organizer_id: string };
};

export type OrderEvent = { status: OrderStatus | "distributed"; created_at: string };

export type PaymentAccount = {
  method: PaymentMethod;
  holder: string;
  bank_name: string | null;
  account_number: string | null;
  qris_image: string | null;
};

/** Yang boleh dikirim browser. Harga, total, dan status sengaja tidak ada di sini. */
export type OrderInput = {
  optionId: string;
  quantity: number;
  dedication: Dedication;
  dedicationName: string;
  method: PaymentMethod;
};

export const NAME_MIN = 2;
export const NAME_MAX = 100;
/** Sama dengan batas bucket `bukti-pembayaran`. */
export const PROOF_MAX_BYTES = 5 * 1024 * 1024;

export function validateDedication(dedication: Dedication, name: string): string | undefined {
  if (dedication !== "other") return undefined;
  const length = name.trim().length;
  if (length < NAME_MIN) return "Tulis nama orang yang diniatkan, atau pilih tanpa mencantumkan nama.";
  if (length > NAME_MAX) return `Nama maksimal ${NAME_MAX} huruf.`;
}

/** `null` jika pengguna memilih tanpa mencantumkan nama. */
export function getDedicationLabel({ dedication, dedication_name }: Pick<Order, "dedication" | "dedication_name">) {
  if (dedication === "none") return null;
  return dedication === "other" ? dedication_name : DEDICATIONS[dedication].label;
}

/** Bukti masih bisa dikirim atau dikirim ulang. */
export const canPay = (status: OrderStatus) => status === "pending_payment" || status === "rejected";

/** Sama dengan aturan cancel_order() di database. */
export const canCancel = ({ status, is_simulation }: Pick<Order, "status" | "is_simulation">) =>
  status !== "cancelled" && (is_simulation || status === "pending_payment");

export type TimelineStep = {
  label: string;
  state: "done" | "current" | "problem" | "todo";
  /** Waktu kejadian, jika sudah terjadi. */
  at?: string;
};

/** Riwayat perkembangan. Penyaluran selalu terpisah: pembayaran berhasil belum berarti sudah disalurkan. */
export function getTimeline(
  order: Pick<Order, "kind" | "status" | "distribution" | "created_at">,
  events: OrderEvent[],
): TimelineStep[] {
  const at = (status: OrderEvent["status"]) => events.findLast((event) => event.status === status)?.created_at;
  const { status } = order;
  const created: TimelineStep = { label: "Pesanan dibuat", state: "done", at: order.created_at };
  if (status === "cancelled") return [created, { label: "Dibatalkan", state: "problem", at: at("cancelled") }];

  const isVerified = status === "verified";
  const isSent = isVerified || status === "proof_submitted" || status === "under_review";
  const steps: TimelineStep[] = [
    created,
    status === "rejected"
      ? { label: "Bukti perlu diperbaiki", state: "problem", at: at("rejected") }
      : { label: "Bukti dikirim", state: isSent ? "done" : "current", at: isSent ? at("proof_submitted") : undefined },
    { label: "Verifikasi", state: isVerified ? "done" : isSent ? "current" : "todo" },
    { label: "Pembayaran terkonfirmasi", state: isVerified ? "done" : "todo", at: isVerified ? at("verified") : undefined },
  ];
  if (order.kind === "charity") {
    const isDistributed = order.distribution === "distributed";
    steps.push({
      label: "Penyaluran",
      state: isDistributed ? "done" : order.distribution ? "current" : "todo",
      at: isDistributed ? at("distributed") : undefined,
    });
  } else {
    steps.push({ label: "Akses kelas", state: isVerified ? "current" : "todo" });
  }
  return steps;
}

/** Memeriksa isi berkas, bukan hanya namanya: hanya JPEG dan WebP yang diterima. */
export function detectImageType(bytes: Uint8Array): "image/jpeg" | "image/webp" | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  const text = String.fromCharCode(...bytes.slice(0, 12));
  return text.startsWith("RIFF") && text.endsWith("WEBP") ? "image/webp" : null;
}

const dateTime = (timezone: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: timezone });

export const formatDateTime = (value: string, timezone: string) => dateTime(timezone).format(new Date(value));
