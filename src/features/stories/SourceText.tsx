import { ChevronDown, ExternalLink } from "lucide-react";
import { SURAHS } from "@/features/quran/catalog";
import { getSurahText } from "@/features/quran/text";
import hadiths from "./hadiths.json";
import type { Source } from "./stories";

type Hadith = { arabic: string; translation: string; source: string; grade: string };

const HADITHS: Record<string, Hadith> = hadiths;
const withoutBrackets = (text: string) => text.replace(/^\[|\]$/g, "");

/** Ayat atau hadis yang menjadi dasar satu bagian kisah, utuh dan sama persis dengan sumbernya. */
export async function SourceText({ source }: { source: Source }) {
  if ("hadith" in source) {
    const { arabic, translation, source: narrator, grade } = HADITHS[source.hadith];
    return (
      <Disclosure title={`Baca hadisnya: ${withoutBrackets(narrator)}`}>
        <Arabic>{arabic}</Arabic>
        <p className="mt-3 leading-relaxed whitespace-pre-line">{translation}</p>
        <a
          href={`https://hadeethenc.com/id/browse/hadith/${source.hadith}`}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] text-muted underline-offset-4 hover:underline"
        >
          HadeethEnc.com nomor {source.hadith}. Derajat: {withoutBrackets(grade)}
          <ExternalLink aria-hidden size={16} className="shrink-0" />
        </a>
      </Disclosure>
    );
  }

  const [surah, from, to] = source.quran;
  const { ayahs } = await getSurahText(surah);
  const range = from === to ? `${from}` : `${from}–${to}`;
  return (
    <Disclosure title={`Baca ayatnya: QS. ${SURAHS[surah - 1].name}: ${range}`}>
      <ol className="divide-y divide-line">
        {ayahs.slice(from - 1, to).map(({ number, arabic, translation, footnotes }) => (
          <li key={number} className="py-4 first:pt-0 last:pb-1">
            <Arabic>{arabic}</Arabic>
            <p className="mt-3 leading-relaxed">
              <span className="font-semibold">{number}.</span> {translation}
            </p>
            {footnotes && <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted">{footnotes}</p>}
          </li>
        ))}
      </ol>
    </Disclosure>
  );
}

function Disclosure({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group mt-3 rounded-card border border-line bg-surface">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-card px-4 py-2 font-semibold text-link [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 leading-snug">{title}</span>
        <ChevronDown
          aria-hidden
          size={20}
          className="shrink-0 transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <div className="border-t border-line px-4 py-4">{children}</div>
    </details>
  );
}

function Arabic({ children }: { children: string }) {
  return (
    <p lang="ar" dir="rtl" className="font-arabic text-[1.5625rem] leading-[2.15] whitespace-pre-line">
      {children}
    </p>
  );
}

/** Wajib tampil bersama ayat dan hadis sesuai ketentuan Tanzil, QuranEnc, dan HadeethEnc. */
export function StoryCredits() {
  const link = "font-semibold text-link underline underline-offset-2";
  return (
    <p className="text-sm leading-relaxed text-muted">
      Kisah diceritakan ulang secara ringkas oleh Bhakti. Hikmah dan pertanyaannya juga dari Bhakti. Teks aslinya tanpa
      perubahan: ayat dari{" "}
      <a href="https://tanzil.net" target="_blank" rel="noreferrer" className={link}>
        Tanzil Project
      </a>{" "}
      (CC BY 3.0), terjemahan Kementerian Agama Republik Indonesia dari{" "}
      <a href="https://quranenc.com/en/browse/indonesian_affairs" target="_blank" rel="noreferrer" className={link}>
        QuranEnc.com
      </a>{" "}
      versi 1.0.1, dan hadis dari{" "}
      <a href="https://hadeethenc.com/id/home" target="_blank" rel="noreferrer" className={link}>
        HadeethEnc.com
      </a>{" "}
      versi 1.22.0.
    </p>
  );
}
