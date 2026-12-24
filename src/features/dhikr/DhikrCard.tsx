import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { Card, SectionTitle } from "@/components/ui/Card";
import type { DhikrItem } from "./categories";
import hadiths from "./hadiths.json";

type Hadith = { arabic: string; translation: string; source: string; grade: string };

const HADITHS: Record<string, Hadith> = hadiths;
const withoutBrackets = (text: string) => text.replace(/^\[|\]$/g, "");

/** Hadis ditampilkan utuh, sama persis dengan sumbernya. */
export function DhikrCard({ hadith, title, repeat, repeatLabel }: DhikrItem) {
  const { arabic, translation, source, grade } = HADITHS[hadith];
  const titleId = `zikir-${hadith}`;
  return (
    <Card aria-labelledby={titleId}>
      <SectionTitle id={titleId}>{title}</SectionTitle>
      <p lang="ar" dir="rtl" className="mt-4 font-arabic text-[1.5625rem] leading-[2.15] whitespace-pre-line">
        {arabic}
      </p>
      <p className="mt-4 leading-relaxed whitespace-pre-line">{translation}</p>
      {repeat && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-input bg-surface-2 px-4 py-2">
          <p className="font-semibold">{repeatLabel ?? `Dibaca ${repeat} kali`}</p>
          <Link
            href={`/worship/tasbih?target=${repeat}`}
            className="inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline"
          >
            Hitung dengan tasbih
          </Link>
        </div>
      )}
      <a
        href={`https://hadeethenc.com/id/browse/hadith/${hadith}`}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-muted underline-offset-4 hover:underline"
      >
        {withoutBrackets(source)} Derajat: {withoutBrackets(grade)}
        <ExternalLink aria-hidden size={16} className="shrink-0" />
      </a>
    </Card>
  );
}

/** Wajib tampil bersama hadis sesuai ketentuan HadeethEnc. */
export function DhikrCredits() {
  return (
    <p className="text-sm leading-relaxed text-muted">
      Teks hadis dan terjemahannya dari{" "}
      <a
        href="https://hadeethenc.com/id/home"
        target="_blank"
        rel="noreferrer"
        className="font-semibold text-link underline underline-offset-2"
      >
        HadeethEnc.com
      </a>
      , versi 1.22.0, tanpa perubahan. Judul dan pengelompokannya dari Bhakti. Jumlah bacaan hanya dicantumkan jika disebut
      di dalam hadisnya.
    </p>
  );
}
