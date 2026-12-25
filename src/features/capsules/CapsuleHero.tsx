import { SealedEnvelopeScene } from "@/components/brand/EnvelopeScene";

export function CapsuleHero() {
  return (
    <section className="relative isolate flex min-h-48 items-center overflow-hidden rounded-hero ring-1 ring-hero-border bg-linear-to-b from-scene-from to-scene-to p-5 text-on-hero shadow-card md:min-h-56 md:p-7">
      <SealedEnvelopeScene className="absolute right-0 bottom-0 -z-10 w-[52%] max-w-70 animate-fade-in" />
      <div className="max-w-[52%]">
        <h2 className="font-heading text-[1.375rem] leading-tight font-semibold text-balance md:text-2xl">
          Pesan untuk masa depan
        </h2>
        <p className="mt-2 text-on-hero-muted">Tulis hari ini, buka saat waktunya tiba.</p>
      </div>
    </section>
  );
}
