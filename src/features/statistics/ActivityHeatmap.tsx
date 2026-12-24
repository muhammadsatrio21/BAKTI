"use client";

import { useState } from "react";
import { formatDay, formatWeekdayLong } from "@/lib/dates";
import { countActivity, getHeat, type Activity } from "./activity";

/** Satu warna, dari muda ke tua. Warna gelapnya mengikuti mode tampilan. */
const HEAT = ["bg-surface-2", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"];

/** Kalender kegiatan: satu kolom per pekan, Senin di baris teratas. `days` harus dimulai hari Senin. */
export function ActivityHeatmap({ days }: { days: Activity[] }) {
  const [picked, setPicked] = useState<Activity>();
  const active = days.filter((day) => countActivity(day) > 0).length;
  const summary = `${active} hari ada kegiatan sejak ${formatDay(days[0].day)}`;

  return (
    <>
      <p className="sr-only">{summary}</p>
      <div
        aria-hidden
        className="grid max-w-lg grid-flow-col grid-rows-7 gap-0.75 [grid-auto-columns:minmax(0,1fr)] sm:gap-1"
      >
        {days.map((day) => (
          <span
            key={day.day}
            onPointerEnter={() => setPicked(day)}
            onClick={() => setPicked(day)}
            className={`aspect-square rounded-[3px] sm:rounded ${HEAT[getHeat(countActivity(day))]} ${
              picked?.day === day.day ? "ring-2 ring-gold" : ""
            }`}
          />
        ))}
      </div>
      <div aria-hidden className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted">
        <span>{picked ? `${formatWeekdayLong(picked.day)}: ${countActivity(picked)} kegiatan` : summary}</span>
        <span className="flex items-center gap-1">
          Sedikit
          {HEAT.map((color) => (
            <span key={color} className={`size-3 rounded-[3px] ${color}`} />
          ))}
          Banyak
        </span>
      </div>
    </>
  );
}
