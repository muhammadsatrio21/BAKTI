/** Tanggal tanpa jam ditulis sebagai "2026-12-23" supaya tidak bergeser karena zona waktu. */

export const addDays = (day: string, amount: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
};

const longDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatDay = (day: string) => longDate.format(new Date(`${day}T00:00:00Z`));

const shortWeekday = new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" });
const longWeekday = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);

export const formatWeekday = (day: string) => shortWeekday.format(toDate(day));
export const formatWeekdayLong = (day: string) => longWeekday.format(toDate(day));
export const formatMonth = (day: string) => monthName.format(toDate(day));

/** Tanggal hari ini di zona waktu pengguna, misalnya "2026-12-24". */
export const getToday = (timezone: string, now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** Memastikan tulisan dari alamat halaman benar-benar tanggal yang ada. */
export const isDay = (value: unknown): value is string =>
  typeof value === "string" &&
  /^20\d{2}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(toDate(value).getTime()) &&
  toDate(value).toISOString().startsWith(value);

/** 0 = Senin, 6 = Minggu. */
export const getWeekdayIndex = (day: string) => (toDate(day).getUTCDay() + 6) % 7;

/** Tujuh tanggal, Senin sampai Minggu, dalam pekan yang memuat `day`. */
export const getWeek = (day: string) => {
  const monday = addDays(day, -getWeekdayIndex(day));
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
};

/** Semua tanggal dalam bulan yang memuat `day`. */
export const getMonth = (day: string) => {
  const first = `${day.slice(0, 7)}-01`;
  const days: string[] = [];
  for (let current = first; current.startsWith(day.slice(0, 7)); current = addDays(current, 1)) days.push(current);
  return days;
};
