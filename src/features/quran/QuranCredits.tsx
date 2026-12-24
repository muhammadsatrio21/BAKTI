/** Sumber teks. Wajib tampil bersama ayat sesuai ketentuan Tanzil dan QuranEnc. */
export function QuranCredits() {
  const link = "font-semibold text-link underline underline-offset-2";
  return (
    <p className="text-sm leading-relaxed text-muted">
      Teks Arab:{" "}
      <a href="https://tanzil.net" target="_blank" rel="noreferrer" className={link}>
        Tanzil Project
      </a>
      , CC BY 3.0. Terjemahan dan catatan kaki: Kementerian Agama Republik Indonesia, dari{" "}
      <a href="https://quranenc.com/en/browse/indonesian_affairs" target="_blank" rel="noreferrer" className={link}>
        QuranEnc.com
      </a>
      , versi 1.0.1. Pembagian juz mengikuti Mushaf Standar Indonesia.
    </p>
  );
}
