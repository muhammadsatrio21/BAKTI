import {
  Bell,
  BookHeart,
  BookMarked,
  BookOpen,
  CalendarCheck,
  CircleDotDashed,
  GraduationCap,
  HandsFolded,
  HeartHandshake,
  Phone,
  Sparkles,
  SquarePlus,
  UsersRound,
} from "lucide-react";
import { DomeIcon } from "@/components/brand/DomeIcon";
import type { IconTileProps } from "@/components/ui/IconTile";
import { isReviewed } from "@/features/quran/review";
import type { TileId } from "./config";

const TILES: Record<TileId, IconTileProps> = {
  quran: { href: "/worship/quran", Icon: BookOpen, label: "Al-Qur’an" },
  prayers: { href: "/doa", Icon: HandsFolded, label: "Doa" },
  parentPrayers: { href: "/doa/orang-tua", Icon: HandsFolded, label: "Doa orang tua" },
  dhikr: { href: "/worship/zikir", Icon: Sparkles, label: "Zikir" },
  tasbih: { href: "/worship/tasbih", Icon: CircleDotDashed, label: "Tasbih" },
  worship: { href: "/worship", Icon: DomeIcon, label: "Ibadah" },
  adab: { href: "/academy?kategori=adab#pelajaran", Icon: BookHeart, label: "Belajar adab" },
  stories: { href: "/stories", Icon: BookMarked, label: "Kisah teladan" },
  academy: { href: "/academy", Icon: GraduationCap, label: "Belajar" },
  care: { href: "/family/care", Icon: HeartHandshake, label: "Bhakti Care" },
  challenge: { href: "/missions/30-hari", Icon: CalendarCheck, label: "30 Hari" },
  reminders: { href: "/family/care/agenda?jenis=semua", Icon: Bell, label: "Pengingat" },
  family: { href: "/family", Icon: UsersRound, label: "Bersama keluarga" },
  contacts: { href: "/family/care/contacts", Icon: Phone, label: "Hubungi keluarga" },
  initiative: { href: "/missions/initiative", Icon: SquarePlus, label: "Catat kebaikan" },
};

/** Teks agama yang belum diperiksa tidak punya halaman, jadi pintasannya juga tidak muncul. */
const isAvailable = (id: TileId) => (id === "quran" || id === "dhikr" || id === "stories" ? isReviewed(id) : true);

export const getTiles = (ids: TileId[]) => ids.filter(isAvailable).map((id) => TILES[id]);
