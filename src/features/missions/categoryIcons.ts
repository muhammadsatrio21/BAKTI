import {
  Brush,
  HandHeart,
  Handshake,
  Heart,
  MessageCircleHeart,
  ShieldCheck,
  Sparkles,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "./config";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  adab: Handshake,
  membantu: Heart,
  mendoakan: HandHeart,
  empati: Sparkles,
  kemandirian: Brush,
  "tanggung-jawab": ShieldCheck,
  lisan: MessageCircleHeart,
  kebersamaan: UsersRound,
};
