import { Clock } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { CATEGORY_ICONS } from "@/features/missions/categoryIcons";
import { CATEGORIES } from "@/features/missions/config";
import { getTodayMissions } from "@/features/missions/data";
import { MissionDetailActions } from "@/features/missions/MissionDetailActions";
import { XpBadge } from "@/features/missions/XpBadge";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Rincian misi" };

export default async function MissionDetailPage({ params }: PageProps<"/missions/[id]">) {
  await requireAccount();
  const { id } = await params;
  const mission = (await getTodayMissions()).find((item) => item.id === id);
  // Misi kemarin atau yang sudah diganti tidak punya halaman lagi.
  if (!mission) redirect("/missions");

  const Icon = CATEGORY_ICONS[mission.category];
  return (
    <>
      <PageHeader
        isNarrow
        title={mission.title}
        subtitle={CATEGORIES[mission.category].label}
        back={{ href: "/missions", label: "Misi" }}
      />
      <div className="mx-auto max-w-reading space-y-6">
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Icon aria-hidden size={30} strokeWidth={1.6} className="text-link" />
            <XpBadge xp={mission.xp} />
            <span className="inline-flex items-center gap-1.5 text-[0.9375rem] text-muted">
              <Clock aria-hidden size={17} />
              Sekitar {mission.minutes} menit
            </span>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold">Yang bisa kamu lakukan</h2>
            <p className="mt-1 leading-relaxed">{mission.description}</p>
          </div>
          <div>
            <h2 className="font-heading text-lg font-semibold">Manfaatnya</h2>
            <p className="mt-1 leading-relaxed">{mission.benefit}</p>
          </div>
        </Card>
        <MissionDetailActions key={mission.id} id={mission.id} isDone={mission.status === "completed"} xp={mission.xp} />
      </div>
    </>
  );
}
