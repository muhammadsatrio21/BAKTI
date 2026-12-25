import {
  Bell,
  BookHeart,
  BookMarked,
  BookOpen,
  CalendarCheck,
  CircleDotDashed,
  GraduationCap,
  HandHeart,
  HandsFolded,
  HeartHandshake,
  Hourglass,
  Images,
  ListChecks,
  Mail,
  MessageCircleHeart,
  NotebookPen,
  Phone,
  Presentation,
  Sparkles,
  SquarePlus,
  UsersRound,
} from "lucide-react";
import { DomeIcon } from "@/components/brand/DomeIcon";
import type { IconTileProps } from "@/components/ui/IconTile";
import { isReviewed } from "@/features/quran/review";
import type { TileId } from "./config";

export const TILES: Record<TileId, IconTileProps> = {
  quran: { href: "/worship/quran", Icon: BookOpen, label: "Al-Qur’an" },
  prayers: { href: "/doa", Icon: HandsFolded, label: "Doa" },
  parentPrayers: { href: "/doa/orang-tua", Icon: HandsFolded, label: "Doa orang tua" },
  dhikr: { href: "/worship/zikir", Icon: Sparkles, label: "Zikir" },
  tasbih: { href: "/worship/tasbih", Icon: CircleDotDashed, label: "Tasbih" },
  prayerTimes: { href: "/worship#jadwal", Icon: DomeIcon, label: "Salat" },
  worship: { href: "/worship", Icon: DomeIcon, label: "Ibadah" },
  adab: { href: "/academy?kategori=adab#pelajaran", Icon: BookHeart, label: "Belajar adab" },
  stories: { href: "/stories", Icon: BookMarked, label: "Kisah teladan" },
  academy: { href: "/academy", Icon: GraduationCap, label: "Belajar" },
  care: { href: "/family/care", Icon: HeartHandshake, label: "Bhakti Care" },
  challenge: { href: "/missions/30-hari", Icon: CalendarCheck, label: "30 Hari" },
  reminders: { href: "/family/care/agenda?jenis=semua", Icon: Bell, label: "Pengingat" },
  family: { href: "/family", Icon: UsersRound, label: "Keluarga" },
  contacts: { href: "/family/care/contacts", Icon: Phone, label: "Hubungi keluarga" },
  initiative: { href: "/missions/initiative", Icon: SquarePlus, label: "Catat kebaikan" },
  letters: { href: "/family/letters", Icon: Mail, label: "Surat" },
  memories: { href: "/family/memories", Icon: Images, label: "Kenangan" },
  capsule: { href: "/family/time-capsule", Icon: Hourglass, label: "Kapsul" },
  journal: { href: "/journal", Icon: NotebookPen, label: "Jurnal" },
  habits: { href: "/missions/habits", Icon: ListChecks, label: "Kebiasaan" },
  companion: { href: "/sahabat-ai", Icon: MessageCircleHeart, label: "Sahabat AI" },
  classes: { href: "/family/classes", Icon: Presentation, label: "Kelas" },
  charity: { href: "/family/charity", Icon: HandHeart, label: "Sedekah" },
};

/** Teks agama yang belum diperiksa tidak punya halaman, jadi pintasannya juga tidak muncul. */
export const isAvailable = (id: TileId) => (id === "quran" || id === "dhikr" || id === "stories" ? isReviewed(id) : true);

export const getTiles = (ids: TileId[]) => ids.filter(isAvailable).map((id) => TILES[id]);
