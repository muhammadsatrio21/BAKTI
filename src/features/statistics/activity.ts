import { addDays, getWeek } from "../../lib/dates.ts";

/** Satu baris dari fungsi database get_activity(). Hari tanpa kegiatan tidak dikirim. */
export type Activity = {
  day: string;
  missions: number;
  initiatives: number;
  challenges: number;
  habits: number;
  xp: number;
};

export type Totals = Omit<Activity, "day">;

const EMPTY: Totals = { missions: 0, initiatives: 0, challenges: 0, habits: 0, xp: 0 };

export const KINDS = {
  missions: "Misi",
  initiatives: "Kebaikan sendiri",
  challenges: "Tantangan",
  habits: "Kebiasaan",
} as const satisfies Partial<Record<keyof Totals, string>>;

export const countActivity = ({ missions, initiatives, challenges, habits }: Totals) =>
  missions + initiatives + challenges + habits;

function sum(rows: Totals[]): Totals {
  const total = { ...EMPTY };
  for (const row of rows) for (const key of Object.keys(EMPTY) as (keyof Totals)[]) total[key] += row[key];
  return total;
}

/** `count` hari terakhir sampai `today`. Hari kosong bernilai nol. */
export function getLastDays(rows: Activity[], today: string, count: number): Activity[] {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  return Array.from({ length: count }, (_, index) => {
    const day = addDays(today, index - count + 1);
    return byDay.get(day) ?? { day, ...EMPTY };
  });
}

/** `count` pekan terakhir, Senin sampai Minggu. `day` adalah hari Senin pekan itu. */
export function getLastWeeks(rows: Activity[], today: string, count: number): Activity[] {
  const [monday] = getWeek(today);
  return Array.from({ length: count }, (_, index) => {
    const start = addDays(monday, (index - count + 1) * 7);
    const end = addDays(start, 6);
    return { day: start, ...sum(rows.filter(({ day }) => day >= start && day <= end)) };
  });
}

/** Banyaknya hari yang ada kegiatannya pada pekan yang memuat `today`. */
export const countActiveDays = (rows: Activity[], today: string) =>
  rows.filter((row) => getWeek(today).includes(row.day) && countActivity(row) > 0).length;

/** 0 sampai 4, untuk warna di kalender kegiatan. */
export const getHeat = (count: number) => (count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4);
