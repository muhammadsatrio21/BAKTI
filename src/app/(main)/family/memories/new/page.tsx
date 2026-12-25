import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { MEMORY_KINDS } from "@/features/memories/config";
import { getMemoryUsage } from "@/features/memories/data";
import { NewMemoryForm } from "@/features/memories/NewMemoryForm";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Tambah kenangan" };

export default async function NewMemoryPage({ searchParams }: PageProps<"/family/memories/new">) {
  const { profile, preferences } = await requireAccount();
  const { jenis } = await searchParams;
  const usage = await getMemoryUsage();
  return (
    <>
      <PageHeader
        title="Tambah kenangan"
        subtitle="Hanya kamu yang bisa membukanya."
        back={{ href: "/family/memories", label: "Ruang Kenangan" }}
        isNarrow
      />
      <Card className="mx-auto max-w-reading">
        <NewMemoryForm
          today={getToday(preferences.timezone)}
          initialKind={typeof jenis === "string" && isOption(MEMORY_KINDS, jenis) ? jenis : "foto"}
          canStoreMedia={usage.can_store_media}
          isChild={profile.age_group === "under_13"}
        />
      </Card>
    </>
  );
}
