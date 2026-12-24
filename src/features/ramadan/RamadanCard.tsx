import { ChevronRight } from "lucide-react";
import { MosqueScene } from "@/components/brand/Illustrations";
import { SectionTitle } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/LinkButton";
import { getRamadanSummary } from "./summary";

/** Kartu Mode Ramadan di halaman Ibadah. */
export async function RamadanCard() {
  const { description } = await getRamadanSummary();
  return (
    <section
      aria-labelledby="mode-ramadan"
      className="relative isolate flex flex-col items-start overflow-hidden rounded-hero ring-1 ring-hero-border bg-linear-to-br from-hero-from to-hero-to p-5 text-on-hero shadow-card xl:p-6"
    >
      <MosqueScene className="absolute right-0 bottom-0 -z-10 h-full max-h-52 w-[44%] max-w-72" />
      <SectionTitle id="mode-ramadan">Mode Ramadan</SectionTitle>
      <p className="mt-2 mb-5 max-w-[62%] text-on-hero-muted">{description}</p>
      <LinkButton
        href="/worship/ramadan"
        variant="gold"
        size="compact"
        className="group mt-auto whitespace-nowrap"
      >
        Buka mode
        <ChevronRight aria-hidden size={19} className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </LinkButton>
    </section>
  );
}
