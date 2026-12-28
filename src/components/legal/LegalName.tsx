import { LEGAL_PATHS, isLegalPublished } from "@/lib/auth/legal";

const NAMES = { terms: "Syarat & Ketentuan", privacy: "Kebijakan Privasi" };

/** Nama dokumen hukum. Menjadi tautan setelah dokumennya terbit, agar draf tidak terbuka dari aplikasi. */
export function LegalName({ document }: { document: keyof typeof NAMES }) {
  if (!isLegalPublished) return <strong className="text-link">{NAMES[document]}</strong>;
  return (
    // Tab baru agar isian formulir tidak hilang.
    <a
      href={LEGAL_PATHS[document]}
      target="_blank"
      rel="noopener"
      className="font-bold text-link underline underline-offset-2"
    >
      {NAMES[document]}
    </a>
  );
}
