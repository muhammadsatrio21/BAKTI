import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSONS, getLessonPercent } from "../src/features/academy/lessons.ts";
import { getAgenda, occursOn, type Reminder } from "../src/features/care/agenda.ts";
import { getAvailableKinds, normalizePhone, toWhatsAppNumber, validatePhone } from "../src/features/care/config.ts";
import { buildCalendarFile } from "../src/features/care/ics.ts";
import { getBadges } from "../src/features/missions/badges.ts";
import { getMonth, getToday, getWeek, isDay } from "../src/lib/dates.ts";
import { buildMessage } from "../supabase/functions/send-reminders/message.ts";

const base: Reminder = {
  id: "00000000-0000-4000-8000-000000000001",
  kind: "medicine",
  title: "Obat pagi",
  note: null,
  at_time: "08:00:00",
  repeats: "daily",
  starts_on: "2026-12-24",
  ends_on: null,
  is_active: true,
};

test("agenda: pengulangan harian, mingguan, dan sekali", () => {
  assert.equal(occursOn(base, "2026-12-23"), false);
  assert.equal(occursOn(base, "2027-01-01"), true);
  assert.equal(occursOn({ ...base, ends_on: "2026-12-25" }, "2026-12-26"), false);
  assert.equal(occursOn({ ...base, is_active: false }, "2026-12-24"), false);

  const weekly = { ...base, repeats: "weekly" as const };
  assert.equal(occursOn(weekly, "2026-12-31"), true);
  assert.equal(occursOn(weekly, "2026-12-30"), false);

  const once = { ...base, repeats: "once" as const };
  assert.equal(occursOn(once, "2026-12-24"), true);
  assert.equal(occursOn(once, "2026-12-25"), false);
});

test("agenda diurutkan menurut jam", () => {
  const late = { ...base, id: "b", at_time: "19:00:00" };
  assert.deepEqual(
    getAgenda([late, base], "2026-12-24").map(({ id }) => id),
    [base.id, "b"],
  );
});

test("agenda memakai jam baru untuk pengingat yang ditunda", () => {
  const late = { ...base, id: "b", at_time: "09:00:00" };
  const agenda = getAgenda([base, late], "2026-12-24", new Map([[base.id, "10:15:00"]]));
  assert.deepEqual(
    agenda.map(({ id, snoozed_to }) => [id, snoozed_to]),
    [
      ["b", undefined],
      [base.id, "10:15:00"],
    ],
  );
  assert.equal(agenda[1].at_time, "08:00:00", "jadwal aslinya tetap");
});

test("tanggal: pekan mulai Senin, bulan kabisat, zona waktu, dan alamat yang salah", () => {
  assert.deepEqual([getWeek("2026-12-27")[0], getWeek("2026-12-27")[6]], ["2026-12-21", "2026-12-27"]);
  assert.equal(getMonth("2028-02-10").length, 29);
  const moment = new Date("2026-12-23T18:00:00Z");
  assert.equal(getToday("Asia/Jakarta", moment), "2026-12-24");
  assert.equal(getToday("UTC", moment), "2026-12-23");
  assert.equal(isDay("2026-02-30"), false);
  assert.equal(isDay("9999-99-99"), false);
  assert.equal(isDay(["2026-12-24"]), false);
});

test("berkas kalender: pengulangan, tanda baca, dan panjang baris", () => {
  const file = buildCalendarFile({
    ...base,
    title: "Obat; pagi, siang",
    note: `Sesudah makan\n${"catatan panjang ".repeat(12)}`,
    ends_on: "2027-01-10",
  });
  assert.match(file, /DTSTART:20261224T080000\r\n/);
  assert.match(file, /RRULE:FREQ=DAILY;UNTIL=20270110T235959\r\n/);
  assert.match(file, /SUMMARY:Obat\\; pagi\\, siang\r\n/);
  assert.ok(file.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  assert.doesNotMatch(buildCalendarFile({ ...base, repeats: "once" }), /RRULE/);
});

test("nomor telepon", () => {
  assert.equal(normalizePhone("(0812) 3456-7890"), "081234567890");
  assert.equal(toWhatsAppNumber("081234567890"), "6281234567890");
  assert.equal(toWhatsAppNumber("+6281234567890"), "6281234567890");
  assert.ok(validatePhone("bukan nomor"));
});

test("jenis pengingat mengikuti kondisi keluarga dan pilihan konten", () => {
  assert.deepEqual(getAvailableKinds({ content: "universal", family_context: "passed" }), ["visit"]);
  assert.equal(getAvailableKinds({ content: "islamic", family_context: "together" }).length, 5);
});

test("badge terbuka tepat di targetnya", () => {
  const empty = {
    active_days: 0,
    missions: 0,
    initiatives: 0,
    challenge_days: 0,
    challenges_completed: 0,
    lessons_completed: 0,
  };
  assert.equal(getBadges(empty).filter(({ isEarned }) => isEarned).length, 0);
  assert.equal(getBadges({ ...empty, missions: 10 }).filter(({ isEarned }) => isEarned).length, 2);
});

test("pelajaran: kunci cocok dengan aturan database, dan 100% hanya setelah selesai", () => {
  for (const [id, lesson] of Object.entries(LESSONS)) {
    assert.match(id, /^[a-z-]{2,60}$/);
    assert.ok(lesson.steps.length <= 30);
    assert.ok(getLessonPercent(lesson, { step: lesson.steps.length, completed_at: null }) < 100);
  }
});

test("notifikasi: judul pribadi hanya tampil jika dipilih, dan jamnya jam setempat", () => {
  const claimed = {
    reminder_id: base.id,
    occurs_at: "2026-12-24T08:05:00",
    kind: "medicine" as const,
    title: "Obat darah tinggi Ibu",
    devices: null,
  };
  const discreet = buildMessage(claimed, false);
  assert.doesNotMatch(JSON.stringify(discreet), /obat|Ibu/i);
  assert.match(discreet.body, /08\.05/);
  assert.equal(discreet.url, "/family/care/agenda?jenis=semua&tanggal=2026-12-24");
  assert.equal(buildMessage(claimed, true).title, claimed.title);
});
