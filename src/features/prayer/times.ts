import { CalculationMethod, CalculationParameters, Coordinates, PrayerTimes, Rounding } from "adhan";
import { addDays } from "../../lib/dates.ts";
import type { City } from "./cities.ts";

/**
 * Perhitungan jadwal salat dengan library adhan (rumus astronomi Jean Meeus).
 * Hasilnya berupa waktu mutlak (Date), jadi aman untuk semua zona waktu.
 */

export const PRAYER_METHODS = {
  kemenag: { label: "Kemenag RI", description: "Subuh 20°, Isya 18°" },
  muhammadiyah: { label: "Muhammadiyah", description: "Subuh 18°, Isya 18°" },
  mwl: { label: "Muslim World League", description: "Subuh 18°, Isya 17°" },
} as const;

export type PrayerMethod = keyof typeof PRAYER_METHODS;

export const PRAYER_NAMES = {
  fajr: "Subuh",
  sunrise: "Terbit",
  dhuhr: "Zuhur",
  asr: "Asar",
  maghrib: "Magrib",
  isha: "Isya",
} as const;

export type PrayerKey = keyof typeof PRAYER_NAMES;
export type PrayerEntry = { key: PrayerKey; name: string; time: Date };

/** Menit pengaman (ihtiyat) yang lazim dipakai jadwal resmi di Indonesia. */
const IHTIYAT_MINUTES = 2;

function getParameters(method: PrayerMethod): CalculationParameters {
  if (method === "mwl") return CalculationMethod.MuslimWorldLeague();

  const parameters = new CalculationParameters("Other", method === "kemenag" ? 20 : 18, 18);
  parameters.rounding = Rounding.Up;
  const { adjustments } = parameters;
  adjustments.fajr = IHTIYAT_MINUTES;
  adjustments.dhuhr = IHTIYAT_MINUTES;
  adjustments.asr = IHTIYAT_MINUTES;
  adjustments.maghrib = IHTIYAT_MINUTES;
  adjustments.isha = IHTIYAT_MINUTES;
  // Terbit justru dimajukan, karena menandai batas akhir waktu Subuh.
  adjustments.sunrise = -IHTIYAT_MINUTES;
  return parameters;
}

/** Tanggal di kota tersebut, misalnya "2026-12-23", berapa pun zona waktu servernya. */
export const getLocalDay = (now: Date, timezone: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);

export function getPrayerTimes(
  location: Pick<City, "latitude" | "longitude">,
  method: PrayerMethod,
  day: string,
): PrayerEntry[] {
  const [year, month, date] = day.split("-").map(Number);
  const times = new PrayerTimes(
    new Coordinates(location.latitude, location.longitude),
    // adhan hanya membaca tahun, bulan, dan tanggalnya.
    new Date(year, month - 1, date),
    getParameters(method),
  );
  return (Object.keys(PRAYER_NAMES) as PrayerKey[]).map((key) => ({ key, name: PRAYER_NAMES[key], time: times[key] }));
}

/** Salat wajib yang belum masuk waktunya, dari hari ini sampai besok. */
export function getUpcomingPrayers(city: City, method: PrayerMethod, now: Date): PrayerEntry[] {
  const today = getLocalDay(now, city.timezone);
  return [today, addDays(today, 1)]
    .flatMap((day) => getPrayerTimes(city, method, day))
    .filter(({ key, time }) => key !== "sunrise" && time > now);
}

export const formatClock = (time: Date, timezone: string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .format(time)
    .replace(":", ".");
