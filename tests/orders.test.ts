import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import {
  canCancel,
  canPay,
  DEDICATIONS,
  detectImageType,
  getDedicationLabel,
  getTimeline,
  METHODS,
  STATUSES,
  validateDedication,
  type OrderStatus,
} from "../src/features/orders/config.ts";
import { CLASS_CATEGORIES, formatRupiah, formatSchedule, searchPrograms, type Program } from "../src/features/programs/config.ts";
import { buildMessage, getTtlSeconds } from "../supabase/functions/send-reminders/message.ts";

const sql = readFileSync(new URL("../supabase/migrations/20261227090000_programs_orders.sql", import.meta.url), "utf8");
const readKeys = (pattern: RegExp) => [...sql.match(pattern)![1].matchAll(/'([^']+)'/g)].map(([, key]) => key).sort();

test("pilihan di aplikasi sama dengan aturan di database", () => {
  assert.deepEqual(readKeys(/dedication in \(([^)]+)\)/), Object.keys(DEDICATIONS).sort());
  assert.deepEqual(readKeys(/status in\s+\(([^)]+)\)/), Object.keys(STATUSES).sort());
  assert.deepEqual(readKeys(/method in \(([^)]+)\)/), Object.keys(METHODS).sort());
  assert.deepEqual(readKeys(/category in \(([^)]+)\)/), Object.keys(CLASS_CATEGORIES).sort());
});

test("semua gambar di katalog awal benar-benar ada", () => {
  const paths = [...sql.matchAll(/'(\/assets\/[^'^]+)'/g)].map(([, path]) => path).filter((path) => path !== "/assets/");
  assert.ok(paths.length >= 8);
  for (const path of paths) assert.ok(existsSync(new URL(`../public${path}`, import.meta.url)), path);
});

test("nominal ditulis dalam rupiah", () => {
  assert.equal(formatRupiah(100000), "Rp100.000");
  assert.equal(formatRupiah(3 * 150000), "Rp450.000");
});

test("niat Lainnya wajib bernama, pilihan lain tidak", () => {
  assert.ok(validateDedication("other", "   "));
  assert.ok(validateDedication("other", "a".repeat(101)));
  assert.equal(validateDedication("other", "Kakek dan Nenek"), undefined);
  assert.equal(validateDedication("none", ""), undefined);
  assert.equal(getDedicationLabel({ dedication: "other", dedication_name: "Siti Aminah" }), "Siti Aminah");
  assert.equal(getDedicationLabel({ dedication: "parents", dedication_name: null }), "Ayah & Ibu");
  assert.equal(getDedicationLabel({ dedication: "none", dedication_name: null }), null);
});

const states = (status: OrderStatus, distribution: "awaiting_distribution" | "distributed" | null = null) =>
  getTimeline({ kind: "charity", status, distribution, created_at: "2026-12-25T00:00:00Z" }, []).map(({ state }) => state);

test("riwayat: mengirim bukti belum berarti berhasil, dan berhasil belum berarti disalurkan", () => {
  assert.deepEqual(states("pending_payment"), ["done", "current", "todo", "todo", "todo"]);
  assert.deepEqual(states("under_review"), ["done", "done", "current", "todo", "todo"]);
  assert.deepEqual(states("rejected"), ["done", "problem", "todo", "todo", "todo"]);
  assert.deepEqual(states("verified", "awaiting_distribution"), ["done", "done", "done", "done", "current"]);
  assert.deepEqual(states("verified", "distributed"), ["done", "done", "done", "done", "done"]);
  assert.deepEqual(states("cancelled"), ["done", "problem"]);
});

test("bukti sungguhan yang sedang diperiksa tidak bisa dibatalkan sepihak", () => {
  assert.equal(canCancel({ status: "under_review", is_simulation: false }), false);
  assert.equal(canCancel({ status: "under_review", is_simulation: true }), true);
  assert.equal(canCancel({ status: "cancelled", is_simulation: true }), false);
  assert.ok(canPay("rejected") && canPay("pending_payment") && !canPay("verified"));
});

test("isi berkas bukti diperiksa, bukan hanya namanya", () => {
  const bytes = (text: string) => Uint8Array.from(text, (letter) => letter.charCodeAt(0));
  assert.equal(detectImageType(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0)), "image/jpeg");
  assert.equal(detectImageType(bytes("RIFF1234WEBPVP8 ").slice(0, 12)), "image/webp");
  assert.equal(detectImageType(bytes("<svg onload=x")), null);
  assert.equal(detectImageType(new Uint8Array()), null);
});

test("jadwal kosong ditulis menyusul, dan jamnya mengikuti zona waktu", () => {
  assert.equal(formatSchedule(null, "Asia/Jakarta"), "Jadwal menyusul");
  assert.match(formatSchedule("2027-01-02T12:30:00Z", "Asia/Makassar"), /Sabtu, 2 Januari 2027.*20\.30 WITA/);
});

test("pencarian menemukan narasumber dan mengabaikan huruf besar", () => {
  const program = {
    title: "Qur’anic Parenting",
    summary: "",
    description: "",
    organizer: { name: "Saudagar" },
    options: [],
    sessions: [{ speaker: "Hariyadi Nurwanto", topics: ["Emosi anak"] }],
  } as unknown as Program;
  assert.equal(searchPrograms([program], "hariyadi EMOSI").length, 1);
  assert.equal(searchPrograms([program], "fikih").length, 0);
  assert.equal(searchPrograms([program], "").length, 1);
});

test("notifikasi bukti pembayaran: nominal hanya tampil jika dipilih, dan ketukannya membuka antrean", () => {
  const claimed = {
    reminder_id: "00000000-0000-4000-8000-000000000001",
    occurs_at: "2026-12-25T14:00:00.123456",
    kind: "payment" as const,
    title: "Bukti Rp50.000, BH-91FE0ADB",
    devices: null,
  };
  const discreet = buildMessage(claimed, false);
  assert.equal(discreet.title, "Ada bukti pembayaran baru");
  assert.doesNotMatch(JSON.stringify(discreet), /50\.000|BH-/);
  assert.equal(discreet.url, "/api/payments/review");
  assert.equal(buildMessage(claimed, true).title, claimed.title);
  assert.ok(getTtlSeconds("payment") > getTtlSeconds("medicine"));
});
