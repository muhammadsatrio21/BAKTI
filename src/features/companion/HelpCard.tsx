import { HeartHandshake, Phone } from "lucide-react";
import type { HelpKind } from "./config";

const HELP: Record<HelpKind, { title: string; body: string; call: string; label: string; note: string }> = {
  self: {
    title: "Kamu tidak harus menghadapinya sendirian",
    body: "Terima kasih sudah menuliskannya. Aku program AI, jadi aku tidak cukup untuk menemanimu dalam hal ini. Tolong ceritakan sekarang kepada orang yang kamu percaya, dan mintalah ia menemanimu.",
    call: "119",
    label: "Telepon 119, lalu tekan 8",
    note: "Layanan kesehatan jiwa Healing119 dari Kementerian Kesehatan. Gratis, 24 jam.",
  },
  violence: {
    title: "Keselamatanmu yang utama",
    body: "Jika kamu atau orang lain sedang disakiti, itu bukan salahmu, dan tidak perlu ditahan sendiri. Pergilah ke tempat yang aman dan ceritakan kepada orang dewasa yang kamu percaya.",
    call: "129",
    label: "Telepon SAPA 129",
    note: "Layanan pengaduan kekerasan terhadap perempuan dan anak dari Kementerian PPPA.",
  },
};

/** Arahan ke bantuan manusia. Teksnya tetap dan tidak ditulis AI. */
export function HelpCard({ kind }: { kind: HelpKind }) {
  const { title, body, call, label, note } = HELP[kind];
  return (
    <section aria-label="Bantuan" className="animate-fade-in rounded-card border border-gold bg-notice-bg p-4 sm:p-5">
      <h3 className="flex items-start gap-2.5 font-heading text-lg font-semibold">
        <HeartHandshake aria-hidden size={23} className="mt-0.5 shrink-0 text-notice" /> {title}
      </h3>
      <p className="mt-2">{body}</p>
      <a
        href={`tel:${call}`}
        className="mt-4 inline-flex min-h-13 items-center gap-2.5 rounded-button bg-action px-5 font-semibold text-on-action hover:bg-action-hover"
      >
        <Phone aria-hidden size={19} /> {label}
      </a>
      <p className="mt-3 text-[0.9375rem]">{note} Dalam keadaan darurat, datangi IGD atau kantor polisi terdekat.</p>
    </section>
  );
}
