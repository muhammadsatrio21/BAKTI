import { MapPin } from "lucide-react";
import { MosqueScene } from "@/components/brand/Illustrations";
import { LinkButton } from "@/components/ui/LinkButton";

/** Tampil selama pengguna belum memilih kota. */
export function PrayerSetupCard() {
  return (
    <section
      aria-labelledby="atur-salat"
      className="relative isolate flex h-full min-h-52 flex-col items-start justify-center overflow-hidden rounded-hero ring-1 ring-hero-border bg-linear-to-br from-hero-from to-hero-to p-5 text-on-hero shadow-card xl:p-7"
    >
      <MosqueScene className="absolute right-0 bottom-0 -z-10 h-full max-h-72 w-[52%] max-w-96" />
      <h2 id="atur-salat" className="font-heading text-[1.75rem] leading-tight font-bold tracking-[-0.02em]">
        Jadwal salat
      </h2>
      <p className="mt-1.5 max-w-[56%] text-on-hero-muted">Pilih kotamu dari daftar. GPS tidak dipakai.</p>
      <LinkButton href="/settings#jadwal-salat" variant="gold" size="compact" className="mt-4 whitespace-nowrap">
        <MapPin aria-hidden size={19} />
        Atur lokasi
      </LinkButton>
    </section>
  );
}
