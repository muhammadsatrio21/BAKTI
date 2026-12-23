import assert from "node:assert/strict";
import { test } from "node:test";
import { formatCode, normalizeCode, validateCode } from "../src/features/family/consent.ts";
import { getLevel, validateInitiativeTitle } from "../src/features/missions/config.ts";
import { validateAgeForMode, validateDisplayName } from "../src/features/profile/options.ts";
import { addDays } from "../src/lib/dates.ts";

test("level: naik sesuai batas XP dan berhenti di level tertinggi", () => {
  assert.equal(getLevel(0).name, "Benih Kebaikan");
  assert.equal(getLevel(199).number, 1);
  assert.equal(getLevel(200).name, "Tunas Bhakti");
  assert.equal(getLevel(450).percent, 50);
  assert.equal(getLevel(9999).number, 5);
  assert.equal(getLevel(9999).percent, 100);
});

test("usia harus cocok dengan mode", () => {
  assert.equal(validateAgeForMode("under_13", "child"), undefined);
  assert.equal(validateAgeForMode("teen", "student"), undefined);
  assert.ok(validateAgeForMode("adult", "child"));
  assert.ok(validateAgeForMode("teen", "guardian"));
  assert.ok(validateAgeForMode("", "individual"));
  // Nama bawaan JavaScript tidak boleh dianggap pilihan yang sah.
  assert.ok(validateAgeForMode("constructor", "individual"));
});

test("kode wali: huruf kecil, spasi, dan tanda hubung diterima", () => {
  assert.equal(normalizeCode(" abcd-2345 "), "ABCD2345");
  assert.equal(formatCode("ABCD2345"), "ABCD-2345");
  assert.equal(validateCode("abcd 2345"), undefined);
  assert.ok(validateCode("ABC"));
});

test("isian singkat ditolak", () => {
  assert.ok(validateDisplayName(" A "));
  assert.ok(validateInitiativeTitle("  "));
  assert.equal(validateInitiativeTitle("Menyapu"), undefined);
});

test("tanggal berpindah bulan dan tahun dengan benar", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
});
