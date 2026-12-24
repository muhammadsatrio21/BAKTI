import { VERSES, VERSES_REVIEWED, type VerseKey } from "./verses";

/** Satu ayat lengkap dengan sumbernya. Sebelum diperiksa, hanya nama surahnya yang tampil. */
export function VerseCard({ verse }: { verse: VerseKey }) {
  const { surah, reference, arabic, translation } = VERSES[verse];
  const source = `QS. ${surah}: ${reference.split(":")[1]}`;

  return (
    <figure className="rounded-card border border-line bg-surface p-5 shadow-card">
      <figcaption className="font-heading font-semibold text-link">{source}</figcaption>
      {VERSES_REVIEWED ? (
        <>
          <p lang="ar" dir="rtl" className="mt-4 font-arabic text-[1.75rem] leading-[2.1]">
            {arabic}
          </p>
          <blockquote className="mt-4 border-t border-line pt-4 leading-relaxed">{translation}</blockquote>
        </>
      ) : (
        <p className="mt-2 text-muted">Teks ayat dan terjemahannya sedang ditinjau. Sementara ini, bukalah di mushafmu.</p>
      )}
    </figure>
  );
}

/** Sumber teks. Wajib tampil bersama ayat sesuai ketentuan Tanzil dan QuranEnc. */
export function VerseCredits() {
  if (!VERSES_REVIEWED) return null;
  const link = "font-semibold text-link underline underline-offset-2";
  return (
    <p className="text-sm leading-relaxed text-muted">
      Teks Arab:{" "}
      <a href="https://tanzil.net" target="_blank" rel="noreferrer" className={link}>
        Tanzil Project
      </a>
      , CC BY 3.0. Terjemahan: Kementerian Agama Republik Indonesia, dari{" "}
      <a href="https://quranenc.com" target="_blank" rel="noreferrer" className={link}>
        QuranEnc.com
      </a>
      , versi 1.0.1.
    </p>
  );
}
