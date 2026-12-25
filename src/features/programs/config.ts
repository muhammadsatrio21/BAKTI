/** Kuncinya harus sama dengan aturan `check` di database. */
export const CLASS_CATEGORIES = {
  parenting: { label: "Parenting" },
  akhlak: { label: "Akhlak" },
  tahfizh: { label: "Tahfizh" },
  keluarga: { label: "Keluarga" },
  "pengembangan-diri": { label: "Pengembangan diri" },
  kemandirian: { label: "Kemandirian" },
} as const;

export type ClassCategory = keyof typeof CLASS_CATEGORIES;
export type ProgramKind = "class" | "charity";

export const PROGRAM_PATHS: Record<ProgramKind, string> = { class: "/family/classes", charity: "/family/charity" };

export type ProgramOption = {
  id: string;
  title: string;
  description: string;
  /** Rupiah utuh. */
  price: number;
  unit: string;
  max_quantity: number;
  image: string | null;
  is_available: boolean;
};

export type Poster = { position: number; title: string; alt: string; src: string; width: number; height: number };

export type ClassSession = {
  position: number;
  topics: string[];
  speaker: string;
  speaker_role: string;
  /** `null` berarti jadwalnya belum diumumkan penyelenggara. */
  starts_at: string | null;
};

export type Program = {
  id: string;
  kind: ProgramKind;
  category: ClassCategory | null;
  title: string;
  summary: string;
  description: string;
  accepts_payments: boolean;
  organizer: { name: string };
  options: ProgramOption[];
  posters: Poster[];
  sessions: ClassSession[];
};

export type DistributionReport = {
  id: number;
  distributed_on: string;
  recipient: string;
  mushaf_count: number;
  book_count: number;
  package_count: number;
  note: string | null;
};

export const formatRupiah = (amount: number) => `Rp${amount.toLocaleString("id-ID")}`;

const matches = (search: string, ...texts: string[]) => {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const text = texts.join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
};

/** Mencari di judul, uraian, penyelenggara, pilihan, dan narasumber. */
export const searchPrograms = (programs: Program[], search: string) =>
  programs.filter((program) =>
    matches(
      search,
      program.title,
      program.summary,
      program.description,
      program.organizer.name,
      ...program.options.map(({ title, description }) => `${title} ${description}`),
      ...program.sessions.map(({ speaker, topics }) => `${speaker} ${topics.join(" ")}`),
    ),
  );

const TIMEZONE_NAMES: Record<string, string> = { "Asia/Jakarta": "WIB", "Asia/Makassar": "WITA", "Asia/Jayapura": "WIT" };

/** Jadwal kelas dalam zona waktu pengguna. */
export function formatSchedule(startsAt: string | null, timezone: string): string {
  if (!startsAt) return "Jadwal menyusul";
  const date = new Date(startsAt);
  const day = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: timezone,
  }).format(date);
  const time = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: timezone }).format(date);
  return `${day}, ${time} ${TIMEZONE_NAMES[timezone] ?? ""}`.trim();
}
