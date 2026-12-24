import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { getLetterTitle } from "@/features/letters/config";
import { getLetter } from "@/features/letters/data";
import { buildLetterText } from "@/features/letters/export";
import { LetterActions } from "@/features/letters/LetterActions";
import { LetterCard } from "@/features/letters/LetterCard";
import { requireAccount } from "@/features/profile/account";
import { formatDay, getToday } from "@/lib/dates";
import { isUuid } from "@/lib/ids";

export const metadata: Metadata = { title: "Kartu surat" };

export default async function LetterCardPage({ params }: PageProps<"/family/letters/[id]/kartu">) {
  const { profile, preferences } = await requireAccount();
  const { id } = await params;
  const letter = isUuid(id) ? await getLetter(id) : null;
  if (!letter) notFound();

  return (
    <>
      <PageHeader title="Kartu surat" back={{ href: `/family/letters/${id}`, label: "Ubah surat" }} />
      <div className="page-split lg:items-start">
        <LetterCard
          letter={letter}
          sender={profile.display_name}
          date={formatDay(getToday(preferences.timezone, new Date(letter.updated_at)))}
        />
        <Card aria-label="Simpan dan bagikan">
          <LetterActions
            id={id}
            title={getLetterTitle(letter)}
            text={buildLetterText(letter, profile.display_name)}
            isDraft={letter.status === "draft"}
          />
        </Card>
      </div>
    </>
  );
}
