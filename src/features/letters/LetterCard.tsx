import { BotanicalSprig } from "@/components/brand/BotanicalSprig";
import { LogoIcon } from "@/components/brand/BrandLogo";
import { getLetterTitle, RECIPIENTS, type Letter } from "./config";
import { LetterBody } from "./LetterBody";

type LetterCardProps = { letter: Letter; sender: string; date: string };

/** Kartu surat yang keluar dari amplop. Kartu yang sama dipakai saat mencetak. */
export function LetterCard({ letter, sender, date }: LetterCardProps) {
  return (
    <div className="mx-auto max-w-xl">
      <svg aria-hidden viewBox="0 0 400 74" className="mx-6 block w-[calc(100%-3rem)] print:hidden">
        <path
          d="M0 74 184 6q16-10 32 0l184 68Z"
          fill="var(--gold)"
          className="origin-bottom animate-flap-open [transform-box:fill-box]"
        />
      </svg>
      <article className="print-area relative isolate -mt-3 animate-letter-rise overflow-hidden rounded-hero border-2 border-gold bg-surface px-6 py-8 shadow-soft md:px-10 md:py-10 print:mt-0 print:shadow-none">
        <BotanicalSprig className="absolute -top-2 -right-px -z-10 w-20 opacity-70 md:w-24" />
        <p className="font-semibold text-link">Untuk {RECIPIENTS[letter.recipient].label}</p>
        <h2 className="mt-1 mb-6 max-w-[85%] font-heading text-2xl leading-tight font-semibold break-words md:text-[1.75rem]">
          {getLetterTitle(letter)}
        </h2>
        {letter.content.length > 0 ? (
          <LetterBody content={letter.content} />
        ) : (
          <p className="text-muted">Isi surat masih kosong.</p>
        )}
        <footer className="mt-8 flex items-end justify-between gap-4 border-t border-line pt-4">
          <p>
            <span className="block font-heading font-semibold break-words">{sender}</span>
            <span className="text-sm text-muted">{date}</span>
          </p>
          <LogoIcon className="w-9 shrink-0" sizes="36px" />
        </footer>
      </article>
    </div>
  );
}
