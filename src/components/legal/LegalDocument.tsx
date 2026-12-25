import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SectionTitle } from "@/components/ui/Card";
import { FormAlert } from "@/components/ui/FormAlert";
import { LEGAL_OPERATOR, LEGAL_VERSION } from "@/lib/auth/legal";
import { formatDay } from "@/lib/dates";

export type LegalSection = { id: string; title: string; body: ReactNode };

type LegalDocumentProps = {
  title: string;
  intro: string;
  sections: LegalSection[];
  /** Dokumen pasangannya, ditautkan di bagian bawah. */
  related: { href: string; label: string };
};

const linkClass = "rounded-sm font-semibold text-link underline underline-offset-4";

/** Kerangka halaman Kebijakan Privasi dan Syarat & Ketentuan. */
export function LegalDocument({ title, intro, sections, related }: LegalDocumentProps) {
  return (
    <div className="mx-auto max-w-2xl px-6 pt-[max(24px,env(safe-area-inset-top))] pb-[max(48px,env(safe-area-inset-bottom))]">
      <header>
        <Link href="/" aria-label="Buka BHAKTI" className="inline-flex min-h-11 items-center rounded-md">
          <BrandLogo />
        </Link>
        <h1 className="mt-8 font-heading text-[32px] leading-[1.18] font-semibold tracking-[-0.02em] sm:text-[38px]">{title}</h1>
        <p className="mt-2 text-muted">
          {LEGAL_OPERATOR ? "Berlaku sejak" : "Disusun"} {formatDay(LEGAL_VERSION)}
        </p>
        {!LEGAL_OPERATOR && (
          <div className="mt-5">
            <FormAlert tone="notice">
              <strong>Draf.</strong> Dokumen ini belum berlaku karena nama dan kontak pengelola belum diisi.
            </FormAlert>
          </div>
        )}
        <p className="mt-5 text-[17px] leading-relaxed">{intro}</p>
      </header>

      <main className="mt-9 space-y-9 text-[17px] leading-relaxed [&_li]:pl-1 [&_p+p]:mt-3 [&_p+ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-link [&_ul+p]:mt-3">
        {sections.map(({ id, title: sectionTitle, body }) => (
          <section key={id} id={id} aria-labelledby={`${id}-judul`} className="scroll-mt-6">
            <SectionTitle id={`${id}-judul`} className="mb-3">
              {sectionTitle}
            </SectionTitle>
            {body}
          </section>
        ))}
      </main>

      <footer className="mt-10 border-t border-line pt-5">
        <Link href={related.href} className={`inline-flex min-h-11 items-center ${linkClass}`}>
          Baca {related.label}
        </Link>
      </footer>
    </div>
  );
}

/** Nama dan email pengelola, dipakai di kedua dokumen. */
export function OperatorContact() {
  if (!LEGAL_OPERATOR) return <p>Nama dan email pengelola akan ditulis di sini sebelum dokumen ini berlaku.</p>;
  return (
    <p>
      BHAKTI dikelola oleh {LEGAL_OPERATOR.name}. Hubungi kami di{" "}
      <a href={`mailto:${LEGAL_OPERATOR.email}`} className={`${linkClass} break-words`}>
        {LEGAL_OPERATOR.email}
      </a>
      .
    </p>
  );
}
