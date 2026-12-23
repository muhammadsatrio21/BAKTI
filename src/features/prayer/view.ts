import "server-only";
import { findCity, type City } from "./cities";
import { PRAYER_METHODS, formatClock, getUpcomingPrayers, type PrayerMethod } from "./times";

type PrayerSettings = { city: string | null; prayer_method: string };

/** Mengubah pengaturan pengguna menjadi kota dan metode yang valid, atau `null` jika kota belum dipilih. */
export function readPrayerSettings(preferences: PrayerSettings): { city: City; method: PrayerMethod } | null {
  const city = findCity(preferences.city);
  if (!city) return null;
  const method = Object.hasOwn(PRAYER_METHODS, preferences.prayer_method)
    ? (preferences.prayer_method as PrayerMethod)
    : "kemenag";
  return { city, method };
}

/** Data siap pakai untuk NextPrayerCard. */
export function getNextPrayerProps(city: City, method: PrayerMethod, now: Date) {
  return {
    city: city.name,
    now: now.getTime(),
    prayers: getUpcomingPrayers(city, method, now).map(({ name, time }) => ({
      name,
      clock: formatClock(time, city.timezone),
      timestamp: time.getTime(),
    })),
  };
}
