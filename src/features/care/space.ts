import {
  CalendarPlus,
  HandsFolded,
  Heart,
  MapPin,
  MessageCircleHeart,
  NotebookPen,
  Phone,
  PhoneCall,
  Pill,
  type LucideIcon,
} from "lucide-react";
import type { ContentPreference, FamilyContext } from "../profile/options";
import { getAvailableKinds, type ReminderKind } from "./config.ts";

type Tile = {
  href: string;
  Icon: LucideIcon;
  label: string;
  /** Hanya tampil jika jenis pengingat ini sesuai kondisi keluarga dan pilihan konten. */
  kind?: ReminderKind;
};

const TILES = {
  message: { href: "/family/care/messages", Icon: MessageCircleHeart, label: "Tulis Pesan", kind: "contact" },
  contacts: { href: "/family/care/contacts", Icon: Phone, label: "Hubungi Orang Tua", kind: "contact" },
  contactReminder: {
    href: "/family/care/reminders/new?jenis=contact",
    Icon: PhoneCall,
    label: "Ingatkan Menelepon",
    kind: "contact",
  },
  medicine: {
    href: "/family/care/agenda?jenis=kesehatan",
    Icon: Pill,
    label: "Pengingat Obat",
    kind: "medicine",
  },
  checkup: {
    href: "/family/care/agenda?jenis=kesehatan",
    Icon: CalendarPlus,
    label: "Jadwal Kontrol",
    kind: "checkup",
  },
  visit: { href: "/family/care/agenda?jenis=kunjungan", Icon: MapPin, label: "Jadwal Kunjungan" },
  homecoming: { href: "/family/care/agenda?jenis=kunjungan", Icon: MapPin, label: "Rencana Pulang" },
  notes: { href: "/family/care/notes", Icon: NotebookPen, label: "Catatan Perhatian" },
  memories: { href: "/family/care/notes", Icon: Heart, label: "Catatan Kenangan" },
  journal: { href: "/journal/new", Icon: NotebookPen, label: "Jurnal Refleksi" },
  prayer: { href: "/doa", Icon: HandsFolded, label: "Doa Orang Tua", kind: "prayer" },
  latePrayer: { href: "/doa/wafat", Icon: HandsFolded, label: "Doa untuk Mereka", kind: "prayer" },
  prayerReminder: {
    href: "/family/care/reminders/new?jenis=prayer",
    Icon: CalendarPlus,
    label: "Ingatkan Berdoa",
    kind: "prayer",
  },
} satisfies Record<string, Tile>;

type Space = {
  title: string;
  /** Kalimat lembut di bawah judul. Jangan menyiratkan bahwa pengguna kurang berbakti. */
  message?: string;
  section: string;
  tiles: (keyof typeof TILES)[];
  /** Pelajaran di Bhakti Academy yang paling pas. */
  lesson?: { id: string; label: string };
  /** Baris di Beranda. Tanpa ini, Beranda tidak menampilkan ruang khusus. */
  shortcut?: string;
};

const DEFAULT_SPACE: Space = {
  title: "Orang tua tercinta",
  section: "Pendampingan",
  tiles: ["medicine", "checkup", "contacts", "message", "visit", "notes", "prayer"],
};

/** Isi Bhakti Care menurut kondisi keluarga yang dipilih sendiri oleh pengguna. */
const SPACES: Record<FamilyContext, Space> = {
  together: DEFAULT_SPACE,
  unspecified: DEFAULT_SPACE,
  apart: {
    title: "Dekat walau berjauhan",
    message: "Kabar singkat pun berarti. Lakukan semampumu hari ini.",
    section: "Hadir dari jauh",
    tiles: ["message", "contacts", "contactReminder", "homecoming", "medicine", "checkup", "notes", "prayer"],
    lesson: { id: "hadir-dari-jauh", label: "Hadir walau berjauhan" },
    shortcut: "Pesan, telepon, dan rencana pulang",
  },
  passed: {
    title: "Mengenang orang tua",
    message: "Rindu tidak harus terburu-buru. Buka bagian ini saat kamu siap.",
    section: "Kebaikan yang diteruskan",
    tiles: ["latePrayer", "prayerReminder", "memories", "journal"],
    lesson: { id: "mengenang-orang-tua", label: "Tetap berbakti setelah mereka tiada" },
    shortcut: "Doa, kenangan, dan jurnal",
  },
};

export function getFamilySpace(preferences: { family_context: FamilyContext; content: ContentPreference }) {
  const space = SPACES[preferences.family_context];
  const kinds = getAvailableKinds(preferences);
  const tiles: Tile[] = space.tiles.map((id) => TILES[id]);
  // Tanpa konten Islami, baris di Beranda tidak menyebut doa.
  const shortcut =
    preferences.family_context === "passed" && !kinds.includes("prayer") ? "Kenangan dan jurnal" : space.shortcut;
  return { ...space, shortcut, tiles: tiles.filter(({ kind }) => !kind || kinds.includes(kind)) };
}
