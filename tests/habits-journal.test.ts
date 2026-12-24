import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { describeDays, getSuggestions, HABIT_KINDS, parseDays, type Habit } from "../src/features/habits/config.ts";
import { getHabitsOn, getWeekProgress } from "../src/features/habits/schedule.ts";
import { getPrompts, MOODS, normalizeSearch, PROMPTS, validateJournalBody } from "../src/features/journal/config.ts";
import { buildJournalText } from "../src/features/journal/export.ts";
import {
  countActiveDays,
  countActivity,
  getHeat,
  getLastDays,
  getLastWeeks,
  type Activity,
} from "../src/features/statistics/activity.ts";
import { buildMessage } from "../supabase/functions/send-reminders/message.ts";

const sql = readFileSync(new URL("../supabase/migrations/20261224150000_habits_journal.sql", import.meta.url), "utf8");
// 24 Desember 2026 adalah hari Kamis.
const TODAY = "2026-12-24";
const habit = (values: Partial<Habit> = {}): Habit => ({
  id: "a",
  kind: "adab",
  title: "Berbicara dengan lembut",
  days: [0, 1, 2, 3, 4, 5, 6],
  remind_at: null,
  is_active: true,
  ...values,
});
const row = (day: string, values: Partial<Activity> = {}): Activity => ({
  day,
  missions: 0,
  initiatives: 0,
  challenges: 0,
  habits: 0,
  xp: 0,
  ...values,
});

test("pilihan di aplikasi sama dengan aturan database", () => {
  const read = (column: string) => sql.match(new RegExp(`${column} in \\(([^)]*)\\)`))?.[1].match(/[a-z]+/g);
  assert.deepEqual(read("kind"), Object.keys(HABIT_KINDS));
  // Daftar pertanyaan diperbarui oleh migrasi Ramadan.
  const ramadan = readFileSync(new URL("../supabase/migrations/20261225130000_ramadan.sql", import.meta.url), "utf8");
  assert.deepEqual(ramadan.match(/prompt in \(([^)]*)\)/)?.[1].match(/[a-z]+/g), Object.keys(PROMPTS));
  assert.deepEqual(read("mood"), Object.keys(MOODS));
});

test("kebiasaan tampil sesuai harinya dan berhenti saat diistirahatkan", () => {
  const thursday = habit({ id: "kamis", days: [3] });
  const friday = habit({ id: "jumat", days: [4] });
  const paused = habit({ id: "istirahat", is_active: false });
  assert.deepEqual(
    getHabitsOn([thursday, friday, paused], TODAY).map(({ id }) => id),
    ["kamis"],
  );
});

test("kemajuan pekan hanya menghitung Senin sampai Minggu ini", () => {
  const logs = ["2026-12-20", "2026-12-21", TODAY].map((day) => ({ habit_id: "a", day }));
  assert.deepEqual(getWeekProgress(habit({ days: [0, 3, 4, 5] }), logs, TODAY), { done: 2, target: 4, percent: 50 });
  assert.equal(getWeekProgress(habit({ days: [3] }), logs, TODAY).percent, 100, "tidak lebih dari 100");
});

test("saran kebiasaan mengikuti konten dan keadaan keluarga", () => {
  const ids = (...args: Parameters<typeof getSuggestions>) => getSuggestions(...args).map(({ id }) => id);
  assert.ok(ids("islamic", "together", []).includes("salat"));
  assert.ok(!ids("universal", "together", []).some((id) => ["salat", "quran", "zikir", "doa-orang-tua"].includes(id)));
  assert.ok(!ids("islamic", "passed", []).includes("menyapa-orang-tua"));
  assert.ok(!ids("islamic", "together", ["salat LIMA waktu"]).includes("salat"), "tidak menyarankan yang sudah ada");
});

test("hari kebiasaan", () => {
  assert.equal(describeDays([6, 5, 4, 3, 2, 1, 0]), "Setiap hari");
  assert.equal(describeDays([4, 0, 1, 2, 3]), "Senin sampai Jumat");
  assert.equal(describeDays([4, 0]), "Senin, Jumat");
  assert.deepEqual(parseDays(["3", "0", "3"]), [0, 3]);
  assert.equal(parseDays(["7"]), null);
});

test("jurnal: pertanyaan, isi, dan pencarian", () => {
  assert.equal(Object.keys(getPrompts("passed"))[0], "kenangan");
  assert.ok(!("kenangan" in getPrompts("together")));
  assert.ok(validateJournalBody("   "));
  assert.ok(validateJournalBody("a".repeat(5001)));
  assert.equal(validateJournalBody("Alhamdulillah."), undefined);
  assert.equal(normalizeSearch(" 100%_ibu* "), "100  ibu");
  assert.equal(normalizeSearch(["a"]), "");
});

test("unduhan jurnal memuat semua isi", () => {
  const text = buildJournalText(
    [
      { id: "1", day: TODAY, prompt: "syukur", mood: "tenang", body: "Baris satu\nbaris dua" },
      { id: "2", day: "2026-12-23", prompt: null, mood: null, body: "Singkat" },
    ],
    TODAY,
  );
  for (const part of [
    "2 catatan",
    "24 Desember 2026",
    "Suasana hati: Tenang",
    PROMPTS.syukur.label,
    "baris dua",
    "Singkat",
  ])
    assert.ok(text.includes(part), part);
  assert.ok(!text.includes("null"));
});

test("statistik: hari dan pekan kosong bernilai nol", () => {
  const rows = [
    row("2026-12-14", { missions: 2 }),
    row("2026-12-20", { habits: 1 }),
    row(TODAY, { initiatives: 1, xp: 15 }),
  ];
  assert.deepEqual(getLastDays(rows, TODAY, 7).map(countActivity), [0, 0, 1, 0, 0, 0, 1]);
  const weeks = getLastWeeks(rows, TODAY, 3);
  assert.deepEqual(
    weeks.map((week) => [week.day, countActivity(week)]),
    [
      ["2026-12-07", 0],
      ["2026-12-14", 3],
      ["2026-12-21", 1],
    ],
  );
  assert.equal(countActiveDays(rows, TODAY), 1);
  assert.equal(countActiveDays([row(TODAY, { xp: 10 })], TODAY), 0, "XP saja bukan kegiatan");
  assert.deepEqual([0, 1, 3, 5, 20].map(getHeat), [0, 1, 2, 3, 4]);
});

test("notifikasi kebiasaan tidak membocorkan namanya", () => {
  const claimed = {
    reminder_id: "x",
    occurs_at: "2026-12-24T18:30:00",
    kind: "habit",
    title: "Salat lima waktu",
    devices: null,
  } as const;
  const message = buildMessage(claimed, false);
  assert.ok(!JSON.stringify(message).includes("Salat"));
  assert.equal(message.url, "/missions/habits?tanggal=2026-12-24");
  assert.equal(buildMessage(claimed, true).title, "Salat lima waktu");
});
