import { ChevronRight, UserRound } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Ref } from "./refs";

/** Daun kecil sebagai tanda jawaban dari Sahabat Bhakti, bukan foto atau wajah manusia. */
function LeafMark() {
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft max-[359px]:hidden">
      <svg aria-hidden viewBox="0 0 24 24" className="size-5.5">
        <path d="M4 17C2 8 8 4 20 4c.6 10-5 16-13 14.5Z" fill="var(--action)" />
        <path
          d="M4.5 20C7 14 11 11 15 8.5"
          stroke="var(--primary-soft)"
          strokeWidth="1.6"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function UserBubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex animate-fade-in items-start justify-end gap-3 pl-8 sm:pl-16">
      <div className="min-w-0 rounded-card rounded-tr-md bg-primary-soft px-4 py-3 leading-relaxed break-words whitespace-pre-line">
        <span className="sr-only">Kamu: </span>
        {children}
      </div>
      <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line max-sm:hidden">
        <UserRound aria-hidden size={20} strokeWidth={1.7} className="text-link" />
      </span>
    </div>
  );
}

type AnswerBubbleProps = {
  children: ReactNode;
  /** Label penulis untuk pembaca layar. */
  author: string;
  refs?: Ref[];
  /** Keterangan kecil di bawah jawaban. */
  note?: string;
};

export function AnswerBubble({ children, author, refs = [], note }: AnswerBubbleProps) {
  return (
    <div className="flex animate-fade-in items-start gap-3 sm:pr-10">
      <LeafMark />
      <div className="min-w-0 flex-1">
        <div className="w-fit max-w-full rounded-card rounded-tl-md border border-line bg-surface px-4 py-3 leading-relaxed break-words whitespace-pre-line shadow-card">
          <span className="sr-only">{author}: </span>
          {children}
        </div>
        {refs.length > 0 && (
          <ul aria-label="Halaman terkait" className="mt-2.5 flex flex-wrap gap-2">
            {refs.map(({ id, label, href }) => (
              <li key={id}>
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-line bg-surface pr-2.5 pl-3.5 text-[0.9375rem] font-semibold text-link hover:border-input-line"
                >
                  {label} <ChevronRight aria-hidden size={17} />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {note && <p className="mt-2 text-sm text-muted">{note}</p>}
      </div>
    </div>
  );
}
