import { Check } from "lucide-react";
import { addDays } from "@/lib/dates";

const weekday = new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" });

/** Tujuh hari terakhir. Hari kosong tampil netral, bukan sebagai kegagalan. */
export function WeekStrip({ today, activeDates }: { today: string; activeDates: string[] }) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));

  return (
    <ul className="grid grid-cols-7 gap-1 text-center text-[0.8125rem] text-muted">
      {days.map((day) => {
        const isActive = activeDates.includes(day);
        return (
          <li key={day} className="flex min-w-0 flex-col items-center gap-1.5">
            <span
              className={`grid aspect-square w-full max-w-10 place-items-center rounded-full border ${
                isActive ? "border-action bg-action text-on-action" : "border-line bg-surface-2"
              }`}
            >
              {isActive && <Check aria-hidden size={18} strokeWidth={2.5} />}
            </span>
            <span>
              {weekday.format(new Date(`${day}T00:00:00Z`))}
              <span className="sr-only">{isActive ? ", ada kegiatan" : ", tidak ada catatan"}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
