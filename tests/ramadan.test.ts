import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { findCity } from "../src/features/prayer/cities.ts";
import {
  ACTIVITIES,
  estimateRamadan,
  getActivities,
  getDayNumber,
  getFastingTimes,
  getMoments,
  getPhase,
  getReminderTimes,
  getStartOptions,
  isStartValid,
  SAHUR_LEADS,
  summarize,
} from "../src/features/ramadan/config.ts";
import { buildMessage } from "../supabase/functions/send-reminders/message.ts";

const sql = readFileSync(new URL("../supabase/migrations/20261224220000_ramadan.sql", import.meta.url), "utf8");
const jakarta = findCity("jakarta")!;
const goal = { starts_on: "2027-02-08", days: 30 as const };

test("pilihan Ramadan sama dengan aturan database", () => {
  assert.deepEqual(sql.match(/check \(kind in \(([^)]*)\)/)?.[1].match(/[a-z-]+/g), Object.keys(ACTIVITIES));
  assert.deepEqual(sql.match(/sahur_lead in \(([^)]*)\)/)?.[1].match(/\d+/g), Object.keys(SAHUR_LEADS));
});

test("perkiraan 1 Ramadan mengikuti kalender Umm al-Qura", () => {
  // 1447 H dan 1448 H dibandingkan dengan perkiraan yang diterbitkan media Indonesia.
  assert.deepEqual(estimateRamadan("2026-12-24"), { year: 1448, startsOn: "2027-02-08" });
  assert.deepEqual(estimateRamadan("2027-03-05"), { year: 1448, startsOn: "2027-02-08" }, "saat sedang berjalan");
  assert.equal(estimateRamadan("2027-04-10").year, 1449, "setelah rangkuman selesai");
  // Tahun 2030 punya dua Ramadan.
  assert.deepEqual(estimateRamadan("2030-06-01"), { year: 1452, startsOn: "2030-12-26" });
});

test("tanggal mulai hanya boleh berbeda satu hari dari perkiraan", () => {
  const estimate = estimateRamadan("2026-12-24");
  assert.deepEqual(getStartOptions(estimate), ["2027-02-07", "2027-02-08", "2027-02-09"]);
  assert.equal(isStartValid("2027-02-10", estimate), false);
  assert.equal(isStartValid("bukan tanggal", estimate), false);
});

test("hari ke berapa dan tahapnya", () => {
  assert.equal(getDayNumber("2027-02-08", goal.starts_on), 1);
  assert.equal(getPhase("2027-02-07", goal), "before");
  assert.equal(getPhase("2027-03-09", goal), "during");
  assert.equal(getPhase("2027-03-09", { ...goal, days: 29 }), "after");
});

test("imsak 10 menit sebelum Subuh, dan hitung mundur berurutan", () => {
  const { imsak, fajr, maghrib } = getFastingTimes(jakarta, "kemenag", "2027-02-08");
  assert.equal(fajr.getTime() - imsak.getTime(), 600_000);
  assert.ok(maghrib > fajr);
  const moments = getMoments(jakarta, "kemenag", "2027-02-08", goal);
  assert.deepEqual(
    moments.map(({ label }) => label),
    ["Imsak", "Subuh", "Berbuka", "Imsak", "Subuh", "Berbuka"],
  );
  assert.ok(moments.every(({ timestamp }, index) => index === 0 || timestamp > moments[index - 1].timestamp));
  assert.equal(getMoments(jakarta, "kemenag", "2027-03-09", goal).length, 3, "malam terakhir tanpa imsak besok");
});

test("jam pengingat memakai jam setempat", () => {
  const jayapura = findCity("jayapura")!;
  for (const city of [jakarta, jayapura]) {
    const { sahur, iftar } = getReminderTimes(city, "kemenag", goal.starts_on, 60);
    assert.equal(sahur.length, 30);
    assert.equal(iftar.length, 30);
    assert.ok(
      sahur.every((time) => /^0[2-4]:\d\d$/.test(time)),
      `sahur ${city.name} ${sahur[0]}`,
    );
    assert.ok(
      iftar.every((time) => /^1[78]:\d\d$/.test(time)),
      `berbuka ${city.name} ${iftar[0]}`,
    );
  }
});

test("kebaikan mengikuti keadaan keluarga dan usia", () => {
  assert.ok(getActivities("adult", "apart").includes("hubungi"));
  assert.ok(!getActivities("adult", "passed").includes("hubungi"));
  assert.ok(getActivities("senior", "passed").includes("silaturahmi"));
  assert.ok(!getActivities("under_13", "together").includes("berbagi"));
  assert.ok(!getActivities("teen", "together").includes("tilawah"));
});

test("rangkuman menghitung halaman dan hari", () => {
  const log = { hijri_year: 1448, amount: 1 };
  assert.deepEqual(
    summarize([
      { ...log, day: "2027-02-08", kind: "tilawah", amount: 12 },
      { ...log, day: "2027-02-09", kind: "tilawah", amount: 8 },
      { ...log, day: "2027-02-09", kind: "doakan" },
      { ...log, day: "2027-02-09", kind: "berbagi" },
    ]),
    { pages: 20, readingDays: 2, kindnessDays: 1 },
  );
});

test("notifikasi sahur dan berbuka", () => {
  const claimed = { reminder_id: "r1", occurs_at: "2027-02-08T18:17:00", title: "", devices: null };
  const message = buildMessage({ ...claimed, kind: "iftar" }, true);
  assert.equal(message.title, "Waktu berbuka sudah tiba");
  assert.match(message.body, /18\.17/);
  assert.equal(buildMessage({ ...claimed, kind: "sahur" }, false).url, "/worship/ramadan");
});
