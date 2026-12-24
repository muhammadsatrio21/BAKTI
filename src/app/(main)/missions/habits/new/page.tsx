import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { HabitForm } from "@/features/habits/HabitForm";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Buat kebiasaan" };

export default async function NewHabitPage() {
  await requireAccount();
  return (
    <>
      <PageHeader title="Buat kebiasaan" back={{ href: "/missions/habits", label: "Kebiasaan baik" }} isNarrow />
      <Card className="mx-auto max-w-reading">
        <HabitForm />
      </Card>
    </>
  );
}
