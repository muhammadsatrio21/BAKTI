import { Annoyed, Frown, Leaf, Meh, Smile, type LucideIcon } from "lucide-react";
import type { Mood } from "./config";

export const MOOD_ICONS: Record<Mood, LucideIcon> = {
  senang: Smile,
  tenang: Leaf,
  biasa: Meh,
  lelah: Annoyed,
  sedih: Frown,
};
