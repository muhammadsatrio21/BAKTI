import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { deleteCareNote } from "@/features/care/actions";
import { CareNoteForm } from "@/features/care/CareNoteForm";
import { getCareNotes } from "@/features/care/data";
import { requireAccount } from "@/features/profile/account";
import { formatDay, getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Catatan perhatian" };

export default async function CareNotesPage() {
  const { preferences } = await requireAccount();
  const notes = await getCareNotes();
  const isMemory = preferences.family_context === "passed";

  return (
    <>
      <PageHeader
        title={isMemory ? "Catatan Kenangan" : "Catatan Perhatian"}
        subtitle={
          isMemory ? "Cerita dan nasihat yang ingin kamu simpan." : "Hal kecil tentang orang tua yang ingin kamu ingat."
        }
        back={{ href: "/family/care", label: "Bhakti Care" }}
      />
      <div className="grid gap-7 lg:grid-cols-2 lg:items-start">
        <Card>
          <CareNoteForm key={notes[0]?.id} />
          <p className="mt-4 text-sm text-muted">
            {isMemory
              ? "Misalnya nasihat yang sering diucapkan, kebiasaan baik, atau hari yang paling kamu ingat."
              : "Misalnya makanan kesukaan, cerita yang sering diulang, atau hal yang membuat tenang."}
          </p>
        </Card>
        {notes.length > 0 && (
          <ul className="space-y-3">
            {notes.map(({ id, body, created_at }) => (
              <li key={id} className="rounded-card border border-line bg-surface p-4 shadow-card">
                <p className="text-sm text-muted">{formatDay(getToday(preferences.timezone, new Date(created_at)))}</p>
                <p className="mt-1 leading-relaxed break-words whitespace-pre-line">{body}</p>
                <ConfirmAction
                  label="Hapus catatan"
                  question="Catatan ini akan dihapus dan tidak bisa dikembalikan."
                  confirmLabel="Hapus"
                  action={deleteCareNote.bind(null, id)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
