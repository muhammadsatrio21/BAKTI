import type { Metadata } from "next";
import { LettersLayout } from "@/features/letters/LettersLayout";
import { NewLetterCard } from "@/features/letters/NewLetterCard";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Tulis surat" };

export default async function NewLetterPage() {
  await requireAccount();
  return (
    <LettersLayout status="draft" mobile="pane">
      <NewLetterCard />
    </LettersLayout>
  );
}
