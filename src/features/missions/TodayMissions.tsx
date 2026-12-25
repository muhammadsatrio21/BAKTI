import { ChevronRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { SectionTitle } from "@/components/ui/Card";
import type { Mission } from "./data";
import { MissionList } from "./MissionList";

type TodayMissionsProps = {
  missions: Mission[];
  isLarge: boolean;
  showXp: boolean;
  /** Dibungkus satu kartu, dipakai saat misi menjadi bagian teratas. */ isPanel: boolean;
};

/** Bagian "Misi hari ini" di Beranda. */
export function TodayMissions({ missions, isLarge, showXp, isPanel }: TodayMissionsProps) {
  const done = missions.filter(({ status }) => status === "completed").length;
  const isAllDone = missions.length > 0 && done === missions.length;

  return (
    <section
      aria-labelledby="misi-hari-ini"
      className={isPanel ? "rounded-hero border border-line bg-surface p-3.5 pb-1 shadow-card sm:p-5 sm:pb-2" : ""}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <SectionTitle id="misi-hari-ini">Misi hari ini</SectionTitle>
        <div className="flex items-center gap-2.5">
          <p className="text-[0.9375rem] text-link">
            {done} dari {missions.length} selesai
          </p>
          <span aria-hidden className="flex gap-1.5">
            {missions.map(({ id }, index) => (
              <span
                key={id}
                className={`size-3.5 rounded-full border-2 transition-colors duration-300 ${
                  index < done ? "border-action bg-action" : "border-input-line"
                }`}
              />
            ))}
          </span>
        </div>
      </div>
      <MissionList missions={missions} variant="compact" isLarge={isLarge} showXp={showXp} />
      {isAllDone && (
        <p
          role="status"
          className="mt-3 flex animate-rise-in items-center gap-2.5 rounded-card border border-gold bg-notice-bg px-4 py-3 font-semibold text-notice"
        >
          <Sparkles aria-hidden size={20} className="shrink-0" />
          Semua misi hari ini selesai. Terima kasih sudah berbuat baik!
        </p>
      )}
      <Link
        href="/missions"
        className="group mx-auto mt-2 flex min-h-11 w-fit items-center gap-1 rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline"
      >
        Lihat semua misi
        <ChevronRight aria-hidden size={19} className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}
