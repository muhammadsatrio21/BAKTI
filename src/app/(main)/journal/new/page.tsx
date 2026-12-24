import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { getDraft } from "@/features/journal/data";
import { JournalForm } from "@/features/journal/JournalForm";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Tulis jurnal" };

export default async function NewJournalPage() {
  const { preferences } = await requireAccount();
  const draft = await getDraft();
  return (
    <>
      <PageHeader title="Tulis jurnal" back={{ href: "/journal", label: "Jurnal" }} isNarrow />
      <Card className="mx-auto max-w-reading">
        <JournalForm today={getToday(preferences.timezone)} familyContext={preferences.family_context} draft={draft} />
      </Card>
    </>
  );
}
