import { EnvelopeCard } from "@/components/brand/EnvelopeCard";
import { getLetterTitle, RECIPIENTS, type Letter } from "./config";
import { LetterBody } from "./LetterBody";

type LetterCardProps = { letter: Letter; sender: string; date: string };

export function LetterCard({ letter, sender, date }: LetterCardProps) {
  return (
    <EnvelopeCard
      eyebrow={`Untuk ${RECIPIENTS[letter.recipient].label}`}
      title={getLetterTitle(letter)}
      sender={sender}
      date={date}
    >
      {letter.content.length > 0 ? (
        <LetterBody content={letter.content} />
      ) : (
        <p className="text-muted">Isi surat masih kosong.</p>
      )}
    </EnvelopeCard>
  );
}
