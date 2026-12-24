import { CalendarPlus, HandsFolded, MapPin, Phone, Pill, type LucideIcon } from "lucide-react";

type Kind = {
  label: string;
  Icon: LucideIcon;
  titleLabel: string;
  placeholder: string;
  defaults: { title: string; at_time: string; repeats: Repeat };
  doneLabel: string;
};

/** Pilihan pengulangan. Nilainya harus sama dengan aturan `check` di database. */
export const REPEATS = {
  once: { label: "Sekali saja" },
  daily: { label: "Setiap hari" },
  weekly: { label: "Setiap minggu" },
} as const;

export type Repeat = keyof typeof REPEATS;

export const KINDS = {
  medicine: {
    label: "Obat",
    Icon: Pill,
    titleLabel: "Nama obat atau jadwal",
    placeholder: "Misalnya obat pagi Ibu",
    defaults: { title: "", at_time: "08:00", repeats: "daily" },
    doneLabel: "Tandai tercatat",
  },
  checkup: {
    label: "Kontrol",
    Icon: CalendarPlus,
    titleLabel: "Kontrol ke mana",
    placeholder: "Misalnya kontrol ke puskesmas",
    defaults: { title: "", at_time: "09:00", repeats: "once" },
    doneLabel: "Tandai selesai",
  },
  visit: {
    label: "Kunjungan",
    Icon: MapPin,
    titleLabel: "Rencana kunjungan",
    placeholder: "Misalnya berkunjung ke rumah keluarga",
    defaults: { title: "", at_time: "10:00", repeats: "once" },
    doneLabel: "Tandai selesai",
  },
  contact: {
    label: "Menghubungi",
    Icon: Phone,
    titleLabel: "Siapa yang dihubungi",
    placeholder: "Misalnya hubungi Ibu",
    defaults: { title: "Hubungi orang tua", at_time: "19:00", repeats: "daily" },
    doneLabel: "Tandai selesai",
  },
  prayer: {
    label: "Doa",
    Icon: HandsFolded,
    titleLabel: "Judul pengingat",
    placeholder: "Misalnya doakan Ayah dan Ibu",
    defaults: { title: "Doakan orang tua", at_time: "06:00", repeats: "daily" },
    doneLabel: "Tandai selesai",
  },
} as const satisfies Record<string, Kind>;

/** Lama penundaan dalam menit. Harus sama dengan snooze_reminder() di database. */
export const SNOOZES = [
  { minutes: 15, label: "15 menit" },
  { minutes: 60, label: "1 jam" },
  { minutes: 180, label: "3 jam" },
];

export type ReminderKind = keyof typeof KINDS;

/** Kelompok pengingat di halaman agenda, dipilih lewat ?jenis= pada alamat. */
export const GROUPS: Record<string, { title: string; kinds: ReminderKind[]; footnote?: string }> = {
  kesehatan: {
    title: "Pengingat Obat & Kontrol",
    kinds: ["medicine", "checkup"],
    footnote: "Sesuai instruksi tenaga kesehatan",
  },
  kunjungan: { title: "Jadwal Kunjungan", kinds: ["visit"] },
  semua: { title: "Agenda Keluarga", kinds: ["medicine", "checkup", "visit", "contact", "prayer"] },
};

/** Jenis yang sesuai kondisi keluarga dan pilihan konten pengguna. */
export function getAvailableKinds(preferences: { content: string; family_context: string }): ReminderKind[] {
  const hidden: ReminderKind[] = [
    ...(preferences.family_context === "passed" ? (["medicine", "checkup", "contact"] as const) : []),
    ...(preferences.content === "islamic" ? [] : (["prayer"] as const)),
  ];
  return GROUPS.semua.kinds.filter((kind) => !hidden.includes(kind));
}

/** Halaman yang memuat pengingat jenis ini. `day` membuka agenda tepat di tanggalnya. */
export function getReminderHome(kind: ReminderKind, day?: string): string {
  if (kind === "prayer" || kind === "contact") return "/doa";
  return `/family/care/agenda?jenis=${kind === "visit" ? "kunjungan" : "kesehatan"}${day ? `&tanggal=${day}` : ""}`;
}

export const NOTE_MAX = 1000;

export function validateReminderTitle(value: string): string | undefined {
  const title = value.trim();
  if (title.length < 2) return "Isi judul, minimal 2 huruf.";
  if (title.length > 80) return "Judul maksimal 80 huruf.";
}

export const validateReminderNote = (value: string) =>
  value.trim().length > 300 ? "Catatan maksimal 300 huruf." : undefined;

export const validateTime = (value: string) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? undefined : "Pilih jam.");

export function validateContactLabel(value: string): string | undefined {
  const label = value.trim();
  if (label.length < 2) return "Isi nama panggilan, minimal 2 huruf.";
  if (label.length > 40) return "Nama panggilan maksimal 40 huruf.";
}

/** Membuang spasi, tanda hubung, dan kurung dari nomor yang disalin. */
export const normalizePhone = (value: string) => value.replace(/[\s().-]/g, "");

export const validatePhone = (value: string) =>
  /^\+?\d{6,15}$/.test(normalizePhone(value)) ? undefined : "Isi nomor telepon, misalnya 0812 3456 7890.";

/** Nomor untuk tautan wa.me harus memakai kode negara tanpa tanda tambah. */
export const toWhatsAppNumber = (phone: string) => phone.replace(/^\+/, "").replace(/^0/, "62");

export function validateCareNote(value: string): string | undefined {
  const note = value.trim();
  if (note.length < 3) return "Tulis catatan, minimal 3 huruf.";
  if (note.length > NOTE_MAX) return `Catatan maksimal ${NOTE_MAX} huruf.`;
}
