import { CalendarHeart, Flower2, HandsFolded, Heart, MoonStar, Sunrise, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { LinkRow } from "@/components/ui/LinkRow";
import { requireIslamicContent } from "@/features/dhikr/access";
import { DHIKR_CATEGORIES, type DhikrCategoryKey } from "@/features/dhikr/categories";
import { DhikrCredits } from "@/features/dhikr/DhikrCard";
import { isReviewed } from "@/features/quran/review";

export const metadata: Metadata = { title: "Zikir" };

const ICONS: Record<DhikrCategoryKey, LucideIcon> = {
  pagi: Sunrise,
  petang: MoonStar,
  "setelah-salat": HandsFolded,
  istigfar: Heart,
  selawat: Flower2,
  harian: CalendarHeart,
};

export default async function DhikrPage() {
  await requireIslamicContent();
  if (!isReviewed("dhikr")) redirect("/worship");
  const keys = Object.keys(DHIKR_CATEGORIES) as DhikrCategoryKey[];

  return (
    <>
      <PageHeader title="Zikir" subtitle="Dari hadis yang jelas sumbernya." back={{ href: "/worship", label: "Ibadah" }} />
      <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 xl:grid-cols-3">
        {keys.map((key) => {
          const { title, description, items } = DHIKR_CATEGORIES[key];
          return (
            <li key={key}>
              <LinkRow
                href={`/worship/zikir/${key}`}
                Icon={ICONS[key]}
                label={title}
                description={`${description}, ${items.length} bacaan`}
              />
            </li>
          );
        })}
      </ul>
      <div className="mt-7 max-w-reading">
        <DhikrCredits />
      </div>
    </>
  );
}
