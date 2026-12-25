import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { readPrayerSettings } from "@/features/prayer/view";
import { requireRamadanAccount } from "@/features/ramadan/access";
import { getStartOptions } from "@/features/ramadan/config";
import { getCurrentRamadan } from "@/features/ramadan/data";
import { RamadanForm } from "@/features/ramadan/RamadanForm";

export const metadata: Metadata = { title: "Atur Ramadan" };

export default async function RamadanSettingsPage() {
  const { preferences } = await requireRamadanAccount();
  const { estimate, goal } = await getCurrentRamadan();
  return (
    <>
      <PageHeader
        title="Atur Ramadan"
        subtitle={`Ramadan ${estimate.year} H`}
        isNarrow
        back={{ href: "/worship/ramadan", label: "Mode Ramadan" }}
      />
      <Card className="mx-auto max-w-reading">
        <RamadanForm
          startOptions={getStartOptions(estimate)}
          estimate={estimate.startsOn}
          goal={goal}
          hasCity={readPrayerSettings(preferences) !== null}
        />
      </Card>
    </>
  );
}
