import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { addDays, formatMonth, formatWeekday, formatWeekdayLong, getMonth, getWeek, getWeekdayIndex } from "@/lib/dates";
import { getAgenda, type Reminder } from "./agenda";

type DayPickerProps = {
  selected: string;
  today: string;
  reminders: Reminder[];
  /** Membuat alamat halaman untuk tanggal yang dipilih. */
  hrefFor: (day: string) => string;
};

const dayNumber = (day: string) => Number(day.slice(8));

function describe(day: string, today: string, reminders: Reminder[]) {
  const count = getAgenda(reminders, day).length;
  return `${formatWeekdayLong(day)}${day === today ? ", hari ini" : ""}, ${count} agenda`;
}

/** Senin sampai Minggu pada pekan tanggal yang dipilih. */
export function WeekPicker({ selected, today, reminders, hrefFor }: DayPickerProps) {
  return (
    <ul className="grid grid-cols-7 gap-1 sm:gap-2">
      {getWeek(selected).map((day) => (
        <li key={day}>
          <Link
            href={hrefFor(day)}
            scroll={false}
            aria-label={describe(day, today, reminders)}
            aria-current={day === selected ? "date" : undefined}
            className={`flex min-h-16 flex-col items-center justify-center rounded-input border text-[0.9375rem] shadow-card transition-colors ${
              day === selected
                ? "border-action bg-action font-semibold text-on-action"
                : `bg-surface hover:border-input-line ${day === today ? "border-gold" : "border-line"}`
            }`}
          >
            <span className="text-sm">{formatWeekday(day)}</span>
            <span className="tabular-nums">{dayNumber(day)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

type MonthPickerProps = DayPickerProps & {
  /** Tanggal mana saja di bulan yang ditampilkan. */
  month: string;
  hrefForMonth: (month: string) => string;
};

/** Kalender satu bulan. Titik menandai hari yang punya agenda. */
export function MonthPicker({ month, selected, today, reminders, hrefFor, hrefForMonth }: MonthPickerProps) {
  const days = getMonth(month);
  const arrow = "grid size-11 place-items-center rounded-input text-link hover:bg-surface-2";

  return (
    <div className="rounded-card border border-line bg-surface px-1.5 py-3 shadow-card sm:p-4">
      <div className="flex items-center justify-between">
        <Link href={hrefForMonth(addDays(days[0], -1))} scroll={false} aria-label="Bulan sebelumnya" className={arrow}>
          <ChevronLeft aria-hidden size={22} />
        </Link>
        <h3 className="font-heading text-lg font-semibold">{formatMonth(month)}</h3>
        <Link
          href={hrefForMonth(addDays(days[days.length - 1], 1))}
          scroll={false}
          aria-label="Bulan berikutnya"
          className={arrow}
        >
          <ChevronRight aria-hidden size={22} />
        </Link>
      </div>
      <div aria-hidden className="mt-1 grid grid-cols-7 text-center text-[0.8125rem] text-muted">
        {getWeek(today).map((day) => (
          <span key={day}>{formatWeekday(day)}</span>
        ))}
      </div>
      <ul className="mt-1 grid grid-cols-7 gap-0.5 sm:gap-1">
        {days.map((day, index) => (
          <li key={day} style={index === 0 ? { gridColumnStart: getWeekdayIndex(day) + 1 } : undefined}>
            <Link
              href={hrefFor(day)}
              scroll={false}
              aria-label={describe(day, today, reminders)}
              aria-current={day === selected ? "date" : undefined}
              className={`flex min-h-11 flex-col items-center justify-center rounded-input border tabular-nums ${
                day === selected
                  ? "border-action bg-action font-semibold text-on-action"
                  : `hover:bg-surface-2 ${day === today ? "border-gold" : "border-transparent"}`
              }`}
            >
              {dayNumber(day)}
              <span
                aria-hidden
                className={`size-1.5 rounded-full ${getAgenda(reminders, day).length > 0 ? "bg-current" : ""}`}
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
