import { addDays, isDay } from "../../lib/dates.ts";
import type { AgeGroup, FamilyContext } from "../profile/options";
import type { City } from "../prayer/cities.ts";
import { formatClock, getPrayerTimes, type PrayerMethod } from "../prayer/times.ts";

/** Pengaturan pengguna untuk satu Ramadan. */
export type RamadanGoal = {
  hijri_year: number;
  starts_on: string;
  days: 29 | 30;
  pages_per_day: number | null;
  sahur_lead: number | null;
  hasIftarReminder: boolean;
};

export type RamadanLog = { hijri_year: number; day: string; kind: ActivityKind; amount: number };

type Activity = { label: string; contexts?: FamilyContext[]; ages?: AgeGroup[] };

/** Kuncinya harus sama dengan aturan `check` di database. Tanpa XP, dan tidak ada yang wajib. */
export const ACTIVITIES = {
  tilawah: { label: "Membaca Al-Qur’an" },
  "sahur-bersama": { label: "Sahur bersama keluarga", contexts: ["together"] },
  "siapkan-berbuka": { label: "Membantu menyiapkan berbuka", contexts: ["together"] },
  "salat-bersama": { label: "Salat berjemaah dengan keluarga", contexts: ["together"] },
  hubungi: { label: "Menghubungi orang tua", contexts: ["apart"] },
  silaturahmi: { label: "Menyambung silaturahmi dengan kerabat orang tua", contexts: ["passed"] },
  doakan: { label: "Mendoakan orang tua" },
  berbagi: { label: "Berbagi semampunya", ages: ["teen", "adult", "senior"] },
} as const satisfies Record<string, Activity>;

export type ActivityKind = keyof typeof ACTIVITIES;

/** Kebaikan harian yang cocok dengan usia dan keadaan keluarga. Tilawah punya kartunya sendiri. */
export function getActivities(ageGroup: AgeGroup, familyContext: FamilyContext): ActivityKind[] {
  return (Object.keys(ACTIVITIES) as ActivityKind[]).filter((kind) => {
    const { contexts, ages }: Activity = ACTIVITIES[kind];
    return kind !== "tilawah" && (!contexts || contexts.includes(familyContext)) && (!ages || ages.includes(ageGroup));
  });
}

export const SAHUR_LEADS = {
  30: { label: "30 menit" },
  45: { label: "45 menit" },
  60: { label: "1 jam" },
  90: { label: "1,5 jam" },
} as const;

export const PAGES_MAX = 100;
export const PAGES_PER_LOG_MAX = 604;
/** Mushaf standar yang banyak dipakai: 604 halaman, 30 juz. */
export const PAGES_PER_JUZ = 20;

const DAY_MS = 86_400_000;
const hijriFormat = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function toHijri(day: string) {
  const parts = Object.fromEntries(
    hijriFormat.formatToParts(new Date(`${day}T00:00:00Z`)).map(({ type, value }) => [type, Number(value)]),
  );
  return { day: parts.day, month: parts.month, year: parts.year };
}

export type RamadanEstimate = { year: number; startsOn: string };

/** Setelah Ramadan selesai, rangkumannya masih menjadi halaman utama selama beberapa hari. */
const RECAP_DAYS = 10;

/**
 * Ramadan yang sedang berjalan atau yang berikutnya, menurut kalender Umm al-Qura.
 * Ini PERKIRAAN: awal Ramadan di Indonesia menunggu sidang isbat atau pengumuman ormas, dan bisa berbeda satu hari.
 */
export function estimateRamadan(today: string): RamadanEstimate {
  let day = addDays(today, -(30 + RECAP_DAYS));
  for (let step = 0; step < 400; step += 1, day = addDays(day, 1)) {
    const hijri = toHijri(day);
    if (hijri.month === 9 && hijri.day === 1) return { year: hijri.year, startsOn: day };
  }
  throw new Error("Tanggal Ramadan tidak ditemukan");
}

/** Pilihan 1 Ramadan: perkiraan, sehari sebelumnya, dan sehari sesudahnya. */
export const getStartOptions = ({ startsOn }: RamadanEstimate) => [
  addDays(startsOn, -1),
  startsOn,
  addDays(startsOn, 1),
];

export const isStartValid = (day: string, estimate: RamadanEstimate) =>
  isDay(day) && getStartOptions(estimate).includes(day);

export const getDayNumber = (day: string, startsOn: string) =>
  Math.round((Date.parse(day) - Date.parse(startsOn)) / DAY_MS) + 1;

export const getRamadanDays = ({ starts_on, days }: Pick<RamadanGoal, "starts_on" | "days">) =>
  Array.from({ length: days }, (_, index) => addDays(starts_on, index));

export type RamadanPhase = "before" | "during" | "after";

export function getPhase(today: string, goal: Pick<RamadanGoal, "starts_on" | "days">): RamadanPhase {
  const number = getDayNumber(today, goal.starts_on);
  return number < 1 ? "before" : number <= goal.days ? "during" : "after";
}

/** Imsak hanya waktu berhati-hati. Puasa dimulai saat Subuh. */
export const IMSAK_MINUTES = 10;

export type FastingTimes = { imsak: Date; fajr: Date; maghrib: Date; isha: Date };

export function getFastingTimes(city: City, method: PrayerMethod, day: string): FastingTimes {
  const times = Object.fromEntries(getPrayerTimes(city, method, day).map(({ key, time }) => [key, time]));
  return {
    imsak: new Date(times.fajr.getTime() - IMSAK_MINUTES * 60_000),
    fajr: times.fajr,
    maghrib: times.maghrib,
    isha: times.isha,
  };
}

/** Jam pengingat untuk 30 hari, ditulis menurut jam setempat, misalnya "03:42". */
export function getReminderTimes(city: City, method: PrayerMethod, startsOn: string, sahurLead: number) {
  const toTime = (time: Date) => formatClock(time, city.timezone).replace(".", ":");
  const all = getRamadanDays({ starts_on: startsOn, days: 30 }).map((day) => getFastingTimes(city, method, day));
  return {
    sahur: all.map(({ imsak }) => toTime(new Date(imsak.getTime() - sahurLead * 60_000))),
    iftar: all.map(({ maghrib }) => toTime(maghrib)),
  };
}

export type Moment = { label: string; clock: string; timestamp: number };

/** Waktu penting berikutnya, dari hari ini sampai besok, untuk hitung mundur. */
export function getMoments(
  city: City,
  method: PrayerMethod,
  today: string,
  goal: Pick<RamadanGoal, "starts_on" | "days">,
) {
  return [today, addDays(today, 1)]
    .filter((day) => getPhase(day, goal) === "during")
    .flatMap((day): Moment[] => {
      const { imsak, fajr, maghrib } = getFastingTimes(city, method, day);
      const toMoment = (label: string, time: Date) => ({
        label,
        clock: formatClock(time, city.timezone),
        timestamp: time.getTime(),
      });
      return [toMoment("Imsak", imsak), toMoment("Subuh", fajr), toMoment("Berbuka", maghrib)];
    });
}

export type RamadanSummary = { pages: number; readingDays: number; kindnessDays: number };

export function summarize(logs: RamadanLog[]): RamadanSummary {
  const reading = logs.filter(({ kind }) => kind === "tilawah");
  return {
    pages: reading.reduce((total, { amount }) => total + amount, 0),
    readingDays: reading.length,
    kindnessDays: new Set(logs.filter(({ kind }) => kind !== "tilawah").map(({ day }) => day)).size,
  };
}
