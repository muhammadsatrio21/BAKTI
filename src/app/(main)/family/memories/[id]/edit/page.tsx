import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { getMemory } from "@/features/memories/data";
import { EditMemoryForm } from "@/features/memories/EditMemoryForm";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";
import { isUuid } from "@/lib/ids";

export const metadata: Metadata = { title: "Ubah kenangan" };

export default async function EditMemoryPage({ params }: PageProps<"/family/memories/[id]/edit">) {
  const { preferences } = await requireAccount();
  const { id } = await params;
  const memory = isUuid(id) ? await getMemory(id) : null;
  if (!memory) notFound();
  return (
    <>
      <PageHeader title="Ubah kenangan" back={{ href: `/family/memories/${id}`, label: "Kembali" }} isNarrow />
      <Card className="mx-auto max-w-reading">
        <EditMemoryForm memory={memory} today={getToday(preferences.timezone)} />
      </Card>
    </>
  );
}
