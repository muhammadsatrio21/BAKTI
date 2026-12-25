import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { deleteJournal } from "@/features/journal/actions";
import { getJournal } from "@/features/journal/data";
import { JournalForm } from "@/features/journal/JournalForm";
import { requireAccount } from "@/features/profile/account";
import { formatDay, getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Baca jurnal" };

export default async function JournalEntryPage({ params }: PageProps<"/journal/[id]">) {
  const { preferences } = await requireAccount();
  const { id } = await params;
  const journal = /^[0-9a-f-]{36}$/i.test(id) ? await getJournal(id) : null;
  if (!journal) notFound();

  return (
    <>
      <PageHeader title={formatDay(journal.day)} back={{ href: "/journal", label: "Jurnal" }} isNarrow />
      <Card className="mx-auto max-w-reading">
        <JournalForm
          today={getToday(preferences.timezone)}
          familyContext={preferences.family_context}
          journal={journal}
        />
        <div className="mt-4 border-t border-line pt-2">
          <ConfirmAction
            label="Hapus jurnal"
            question="Jurnal ini akan dihapus permanen."
            confirmLabel="Hapus"
            action={deleteJournal.bind(null, journal.id)}
          />
        </div>
      </Card>
    </>
  );
}
