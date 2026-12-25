import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  AUDIO_TYPES,
  FILE_MAX_BYTES,
  formatDuration,
  getBaseType,
  getMemoryTitle,
  getPeaks,
  groupByYear,
  IMAGE_TYPES,
  isMemoryDay,
  MEMORY_CATEGORIES,
  MEMORY_KINDS,
  PEAK_COUNT,
  validateDetails,
  type Memory,
} from "../src/features/memories/config.ts";
import { buildMemoriesFile } from "../src/features/memories/export.ts";

const sql = readFileSync(new URL("../supabase/migrations/20261225140000_memories.sql", import.meta.url), "utf8");
const memory: Memory = {
  id: "1",
  kind: "catatan",
  category: "nasihat",
  title: "",
  body: "Saling menjaga",
  happened_on: "2024-09-12",
  is_favorite: false,
};

test("pilihan, jenis berkas, dan batas ukuran sama dengan database", () => {
  const quote = (keys: string[]) => keys.map((key) => `'${key}'`).join(", ");
  assert.ok(sql.includes(`kind in (${quote(Object.keys(MEMORY_KINDS))})`));
  assert.ok(sql.includes(`category in (${quote(Object.keys(MEMORY_CATEGORIES))})`));
  assert.ok(sql.includes(String(FILE_MAX_BYTES)));
  for (const mime of [...IMAGE_TYPES, ...Object.values(AUDIO_TYPES)]) assert.ok(sql.includes(`'${mime}'`), mime);
});

test("bucket kenangan tidak pernah publik", () => {
  assert.match(sql, /\('kenangan', 'kenangan', false,/);
});

test("isian diperiksa sesuai jenisnya", () => {
  const details = { category: "keluarga", title: "", body: "", happened_on: "2026-12-24" } as const;
  assert.deepEqual(validateDetails(details, "foto", "2026-12-24"), {});
  assert.ok(validateDetails(details, "catatan", "2026-12-24").body);
  assert.ok(validateDetails(details, "foto", "2026-12-23").happened_on);
  assert.ok(validateDetails({ ...details, title: "a".repeat(101) }, "foto", "2026-12-24").title);
});

test("tanggal lama diterima, tanggal yang tidak ada ditolak", () => {
  assert.ok(isMemoryDay("1975-06-01"));
  assert.ok(isMemoryDay("2024-02-29"));
  for (const day of ["1900-02-29", "1899-12-31", "2024-13-01", "", null]) assert.ok(!isMemoryDay(day), String(day));
});

test("gelombang mengikuti keras pelannya suara", () => {
  const samples = new Float32Array(4800).map((_, index) => (index < 2400 ? 0.1 : 0.8));
  const peaks = getPeaks(samples);
  assert.equal(peaks.length, PEAK_COUNT);
  assert.equal(peaks.at(-1), 100);
  assert.ok(peaks[0] < 20);
  assert.ok(getPeaks(new Float32Array(10)).every((peak) => peak === 0));
});

test("linimasa, durasi, judul, dan jenis berkas", () => {
  const groups = groupByYear([
    memory,
    { ...memory, happened_on: "2024-09-01" },
    { ...memory, happened_on: "2023-08-28" },
  ]);
  assert.deepEqual(
    groups.map(({ year, items }) => [year, items.length]),
    [
      ["2024", 2],
      ["2023", 1],
    ],
  );
  assert.equal(formatDuration(157_000), "2:37");
  assert.equal(getMemoryTitle(memory), "Catatan kenangan");
  assert.equal(getBaseType("audio/webm;codecs=opus"), "audio/webm");
});

test("unduhan memuat tanggal, kategori, dan isi", () => {
  const text = buildMemoriesFile([memory], "2026-12-24");
  assert.match(text, /1 kenangan/);
  assert.match(text, /12 September 2024, Catatan, Nasihat/);
  assert.match(text, /Saling menjaga/);
});

test("berkas suara: pesan suara WhatsApp dikenali sebagai OGG", () => {
  for (const type of ["audio/ogg", "audio/opus", "application/ogg"]) assert.equal(AUDIO_TYPES[type], "audio/ogg");
  assert.equal(AUDIO_TYPES["video/mp4"], undefined);
});
