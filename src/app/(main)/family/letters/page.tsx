import type { Metadata } from "next";
import { normalizeSearch } from "@/features/journal/config";
import { LETTER_STATUSES } from "@/features/letters/config";
import { LettersLayout } from "@/features/letters/LettersLayout";
import { NewLetterCard } from "@/features/letters/NewLetterCard";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Surat" };

export default async function LettersPage({ searchParams }: PageProps<"/family/letters">) {
  await requireAccount();
  const { tab, cari } = await searchParams;
  return (
    <LettersLayout
      status={tab === LETTER_STATUSES.saved.tab ? "saved" : "draft"}
      search={normalizeSearch(cari)}
      mobile="list"
    >
      <NewLetterCard />
    </LettersLayout>
  );
}
