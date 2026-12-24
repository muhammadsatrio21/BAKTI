import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { PROMPTS } from "@/features/journal/config";
import { getDraft } from "@/features/journal/data";
import { JournalForm } from "@/features/journal/JournalForm";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Tulis jurnal" };

export default async function NewJournalPage({ searchParams }: PageProps<"/journal/new">) {
  const { preferences } = await requireAccount();
  const [draft, { pertanyaan }] = await Promise.all([getDraft(), searchParams]);
  const prompt = typeof pertanyaan === "string" && isOption(PROMPTS, pertanyaan) ? pertanyaan : undefined;
  return (
    <>
      <PageHeader title="Tulis jurnal" back={{ href: "/journal", label: "Jurnal" }} isNarrow />
      <Card className="mx-auto max-w-reading">
        <JournalForm
          today={getToday(preferences.timezone)}
          familyContext={preferences.family_context}
          draft={draft}
          prompt={prompt}
        />
      </Card>
    </>
  );
}
