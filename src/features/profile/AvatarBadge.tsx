import { Flower2, Heart, Leaf, Moon, Star, Sun, type LucideIcon } from "lucide-react";
import type { Avatar } from "./options";

/** Avatar berupa simbol, bukan foto, agar wajah anak tidak perlu diunggah. */
export const AVATAR_ICONS: Record<Avatar, LucideIcon> = {
  leaf: Leaf,
  flower: Flower2,
  sun: Sun,
  moon: Moon,
  star: Star,
  heart: Heart,
};

const SIZES = { sm: { box: "size-11", icon: 21 }, lg: { box: "size-20", icon: 36 } };

export function AvatarBadge({ avatar, size = "sm" }: { avatar: Avatar; size?: keyof typeof SIZES }) {
  const Icon = AVATAR_ICONS[avatar];
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-action text-on-action ${SIZES[size].box}`}>
      <Icon size={SIZES[size].icon} strokeWidth={1.75} />
    </span>
  );
}
