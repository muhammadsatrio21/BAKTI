import {
  BookHeart,
  BookOpen,
  GraduationCap,
  HandsFolded,
  HeartHandshake,
  Leaf,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { DomeIcon } from "@/components/brand/DomeIcon";
import type { HabitKind } from "./config";

export const HABIT_ICONS: Record<HabitKind, LucideIcon> = {
  salat: DomeIcon,
  quran: BookOpen,
  doa: HandsFolded,
  zikir: Sparkles,
  keluarga: HeartHandshake,
  adab: BookHeart,
  belajar: GraduationCap,
  lainnya: Leaf,
};
