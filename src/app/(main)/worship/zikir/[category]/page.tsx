import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { requireIslamicContent } from "@/features/dhikr/access";
import { DHIKR_CATEGORIES } from "@/features/dhikr/categories";
import { DhikrCard, DhikrCredits } from "@/features/dhikr/DhikrCard";
import { isOption } from "@/features/profile/options";
import { isReviewed } from "@/features/quran/review";

export const metadata: Metadata = { title: "Zikir" };

export default async function DhikrCategoryPage({ params }: PageProps<"/worship/zikir/[category]">) {
  await requireIslamicContent();
  if (!isReviewed("dhikr")) redirect("/worship");
  const { category } = await params;
  if (!isOption(DHIKR_CATEGORIES, category)) notFound();

  const { title, description, items } = DHIKR_CATEGORIES[category];
  return (
    <>
      <PageHeader isNarrow title={title} subtitle={`${description}.`} back={{ href: "/worship/zikir", label: "Zikir" }} />
      <div className="mx-auto max-w-reading space-y-5">
        {items.map((item) => (
          <DhikrCard key={item.hadith} {...item} />
        ))}
        <DhikrCredits />
      </div>
    </>
  );
}
