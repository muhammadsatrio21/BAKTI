import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import {
  addDays,
  formatMonth,
  formatWeekday,
  formatWeekdayLong,
  getMonth,
  getWeek,
  getWeekdayIndex,
} from "@/lib/dates";

type CalendarProps = {
  /** Kosong berarti tidak ada tanggal yang dipilih. */
  selected?: string;
  today: string;
  /** Keterangan tanggal untuk pembaca layar, misalnya "2 agenda". */
  describe: (day: string) => string;
  /** Membuat alamat halaman untuk tanggal yang dipilih. */
  hrefFor: (day: string) => string;
  /** Tanggal setelah ini tidak bisa dipilih. */
  max?: string;
};

const dayNumber = (day: string) => Number(day.slice(8));

const getLabel = (day: string, { today, describe }: CalendarProps) =>
  `${formatWeekdayLong(day)}${day === today ? ", hari ini" : ""}, ${describe(day)}`;

/** Senin sampai Minggu pada pekan yang memuat tanggal terpilih. */
export function WeekPicker(props: CalendarProps) {
  const { selected, today, hrefFor, max } = props;
  const base = "flex min-h-16 flex-col items-center justify-center rounded-input border text-[0.9375rem]";
  return (
    <ul className="grid grid-cols-7 gap-1 sm:gap-2">
      {getWeek(selected ?? today).map((day) => {
        const content = (
          <>
            <span className="text-sm">{formatWeekday(day)}</span>
            <span className="tabular-nums">{dayNumber(day)}</span>
          </>
        );
        return (
          <li key={day}>
            {max && day > max ? (
              <span className={`${base} border-transparent text-muted`}>{content}</span>
            ) : (
              <Link
                href={hrefFor(day)}
                scroll={false}
                aria-label={getLabel(day, props)}
                aria-current={day === selected ? "date" : undefined}
                className={`${base} shadow-card transition-colors ${
                  day === selected
                    ? "border-action bg-action font-semibold text-on-action"
                    : `bg-surface hover:border-input-line ${day === today ? "border-gold" : "border-line"}`
                }`}
              >
                {content}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}

type MonthPickerProps = CalendarProps & {
  /** Tanggal mana saja di bulan yang ditampilkan. */
  month: string;
  hrefForMonth: (month: string) => string;
  /** Tanggal yang diberi titik. */
  isMarked: (day: string) => boolean;
};

/** Kalender satu bulan. */
export function MonthPicker({ month, hrefForMonth, isMarked, ...props }: MonthPickerProps) {
  const { selected, today, hrefFor, max } = props;
  const days = getMonth(month);
  const next = addDays(days[days.length - 1], 1);
  const arrow = "grid size-11 place-items-center rounded-input text-link hover:bg-surface-2";
  const base = "flex min-h-11 flex-col items-center justify-center rounded-input border tabular-nums";

  return (
    <div className="rounded-card border border-line bg-surface px-1.5 py-3 shadow-card sm:p-4">
      <div className="flex items-center justify-between">
        <Link href={hrefForMonth(addDays(days[0], -1))} scroll={false} aria-label="Bulan sebelumnya" className={arrow}>
          <ChevronLeft aria-hidden size={22} />
        </Link>
        <h3 className="font-heading text-lg font-semibold">{formatMonth(month)}</h3>
        {max && next > max ? (
          <span className="size-11" />
        ) : (
          <Link href={hrefForMonth(next)} scroll={false} aria-label="Bulan berikutnya" className={arrow}>
            <ChevronRight aria-hidden size={22} />
          </Link>
        )}
      </div>
      <div aria-hidden className="mt-1 grid grid-cols-7 text-center text-[0.8125rem] text-muted">
        {getWeek(today).map((day) => (
          <span key={day}>{formatWeekday(day)}</span>
        ))}
      </div>
      <ul className="mt-1 grid grid-cols-7 gap-0.5 sm:gap-1">
        {days.map((day, index) => (
          <li key={day} style={index === 0 ? { gridColumnStart: getWeekdayIndex(day) + 1 } : undefined}>
            {max && day > max ? (
              <span className={`${base} border-transparent text-muted`}>{dayNumber(day)}</span>
            ) : (
              <Link
                href={hrefFor(day)}
                scroll={false}
                aria-label={getLabel(day, props)}
                aria-current={day === selected ? "date" : undefined}
                className={`${base} ${
                  day === selected
                    ? "border-action bg-action font-semibold text-on-action"
                    : `hover:bg-surface-2 ${day === today ? "border-gold" : "border-transparent"}`
                }`}
              >
                {dayNumber(day)}
                <span aria-hidden className={`size-1.5 rounded-full ${isMarked(day) ? "bg-current" : ""}`} />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
