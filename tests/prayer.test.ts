import assert from "node:assert/strict";
import { test } from "node:test";
import { CITIES } from "../src/features/prayer/cities.ts";
import { formatClock, getLocalDay, getPrayerTimes, getUpcomingPrayers } from "../src/features/prayer/times.ts";

const minutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));

/** Jadwal Kemenag untuk Jakarta Selatan, diterbitkan MUI Jakarta Selatan (muijaksel.or.id), Desember 2026. */
const OFFICIAL = {
  "2026-12-01": { fajr: "04.06", dhuhr: "11.45", asr: "15.10", maghrib: "17.58", isha: "19.13" },
  "2026-12-12": { fajr: "04.09", dhuhr: "11.50", asr: "15.16", maghrib: "18.04", isha: "19.19" },
  "2026-12-23": { fajr: "04.14", dhuhr: "11.55", asr: "15.21", maghrib: "18.09", isha: "19.25" },
  "2026-12-31": { fajr: "04.18", dhuhr: "11.59", asr: "15.25", maghrib: "18.13", isha: "19.28" },
};

test("jadwal salat: selisih dengan jadwal Kemenag paling banyak 1 menit", () => {
  const southJakarta = { latitude: -6.2615, longitude: 106.8106 };
  for (const [day, expected] of Object.entries(OFFICIAL)) {
    const actual = getPrayerTimes(southJakarta, "kemenag", day);
    for (const [key, clock] of Object.entries(expected)) {
      const time = formatClock(actual.find((entry) => entry.key === key)!.time, "Asia/Jakarta");
      assert.ok(Math.abs(minutes(time) - minutes(clock)) <= 1, `${day} ${key}: ${time}, seharusnya ${clock}`);
    }
  }
});

test("jadwal salat: urut dan masuk akal di semua kota", () => {
  for (const city of CITIES) {
    for (const day of ["2026-06-21", "2026-12-21"]) {
      const times = getPrayerTimes(city, "kemenag", day).map(({ time }) => time.getTime());
      assert.deepEqual(times, times.toSorted((a, b) => a - b), city.name);
      const noon = minutes(formatClock(new Date(times[2]), city.timezone));
      // Zuhur di luar rentang ini berarti koordinat atau zona waktunya salah.
      assert.ok(noon > minutes("11.10") && noon < minutes("12.55"), `${city.name}: Zuhur ${noon}`);
    }
  }
});

test("salat berikutnya: setelah Isya berpindah ke Subuh besok", () => {
  const jakarta = CITIES.find(({ id }) => id === "jakarta")!;
  const lateNight = new Date("2026-12-23T22:00:00+07:00");
  const [next] = getUpcomingPrayers(jakarta, "kemenag", lateNight);
  assert.equal(next.key, "fajr");
  assert.equal(getLocalDay(next.time, jakarta.timezone), "2026-12-24");
});

test("tanggal mengikuti zona waktu kota, bukan server", () => {
  const moment = new Date("2026-12-23T16:30:00Z");
  assert.equal(getLocalDay(moment, "Asia/Jakarta"), "2026-12-23");
  assert.equal(getLocalDay(moment, "Asia/Jayapura"), "2026-12-24");
});
