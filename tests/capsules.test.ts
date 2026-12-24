import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  addMonths,
  BODY_MAX,
  CAPSULE_RECIPIENTS,
  describeWait,
  getCapsuleState,
  TITLE_MAX,
  validateDraft,
  validateLock,
} from "../src/features/capsules/config.ts";
import { buildCapsulesFile } from "../src/features/capsules/export.ts";
import { buildMessage } from "../supabase/functions/send-reminders/message.ts";

const sql = readFileSync(new URL("../supabase/migrations/20261225120000_time_capsules.sql", import.meta.url), "utf8");
const TODAY = "2026-12-24";

test("pilihan kapsul sama dengan aturan database", () => {
  assert.deepEqual(sql.match(/recipient in \(([^)]*)\)/)?.[1].match(/[a-z]+/g), Object.keys(CAPSULE_RECIPIENTS));
  assert.ok(sql.includes(`char_length(body) <= ${BODY_MAX}`));
  assert.ok(sql.includes(`char_length(title) <= ${TITLE_MAX}`));
});

test("kapsul siap dibuka tepat pada tanggalnya", () => {
  assert.equal(getCapsuleState({ status: "locked", opens_on: "2026-12-25" }, TODAY), "locked");
  assert.equal(getCapsuleState({ status: "locked", opens_on: TODAY }, TODAY), "ready");
  assert.equal(getCapsuleState({ status: "draft", opens_on: "2020-01-01" }, TODAY), "draft");
  assert.equal(getCapsuleState({ status: "opened", opens_on: TODAY }, TODAY), "opened");
});

test("tanggal cepat tidak melompati akhir bulan", () => {
  assert.equal(addMonths("2026-08-31", 6), "2027-02-28");
  assert.equal(addMonths("2027-08-31", 6), "2028-02-29");
  assert.equal(addMonths(TODAY, 12), "2027-12-24");
});

test("syarat mengunci kapsul", () => {
  assert.match(validateLock({ body: "  ", opens_on: "2027-01-01" }, TODAY) ?? "", /Tulis pesanmu/);
  assert.match(validateLock({ body: "Hai", opens_on: "" }, TODAY) ?? "", /Pilih tanggal/);
  assert.match(validateLock({ body: "Hai", opens_on: TODAY }, TODAY) ?? "", /mulai besok/);
  assert.match(validateLock({ body: "Hai", opens_on: "2076-12-25" }, TODAY) ?? "", /50 tahun/);
  assert.equal(validateLock({ body: "Hai", opens_on: "2026-12-25" }, TODAY), undefined);
  assert.match(validateDraft({ title: "", body: "a".repeat(BODY_MAX + 1), opens_on: "" }) ?? "", /maksimal/);
  assert.match(validateDraft({ title: "", body: "", opens_on: "2027-02-30" }) ?? "", /tanggal/);
});

test("sisa waktu mudah dibaca", () => {
  assert.equal(describeWait("2026-12-25", TODAY), "Dibuka besok");
  assert.equal(describeWait("2027-01-05", TODAY), "12 hari lagi");
  assert.equal(describeWait("2029-03-30", TODAY), "2 tahun 3 bulan lagi");
  assert.equal(describeWait("2027-12-24", TODAY), "1 tahun lagi");
  assert.equal(describeWait(TODAY, TODAY), "Siap dibuka");
});

test("berkas unduhan tidak memuat isi kapsul terkunci", () => {
  const capsule = { title: "Nanti", recipient: "diri" as const, opens_on: "2027-12-24", body: "RAHASIA" };
  assert.doesNotMatch(buildCapsulesFile([{ ...capsule, status: "locked" }], "Aisyah", TODAY), /RAHASIA/);
  assert.match(buildCapsulesFile([{ ...capsule, status: "opened" }], "Aisyah", TODAY), /RAHASIA/);
});

test("notifikasi kapsul tidak membocorkan judul", () => {
  const claimed = { reminder_id: "k1", occurs_at: "2027-12-24T08:00:00", title: "Rahasia", devices: null };
  assert.deepEqual(buildMessage({ ...claimed, kind: "capsule" }, false), {
    title: "Kapsul waktumu siap dibuka",
    body: "Pesan dari masa lalu sudah menunggumu.",
    url: "/family/time-capsule/k1",
    tag: "k1:2027-12-24T08:00:00",
  });
  assert.equal(buildMessage({ ...claimed, kind: "capsule" }, true).title, "Rahasia");
});
