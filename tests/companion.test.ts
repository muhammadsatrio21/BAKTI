import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { splitAnswer } from "../src/features/companion/answer.ts";
import { getCompanionMode, HISTORY_MAX, parseChatRequest, QUESTION_MAX } from "../src/features/companion/config.ts";
import { COMPANION_TOPICS, getGuides, GUIDES } from "../src/features/companion/guides.ts";
import { buildSystemPrompt } from "../src/features/companion/prompt.ts";
import { BLOCKED_ANSWER, detectHelp, hasSacredQuote } from "../src/features/companion/safety.ts";

const read = (path: string) => readFileSync(new URL(`../src/features/${path}`, import.meta.url), "utf8");

test("anak tidak pernah masuk mode AI, remaja menunggu izin wali", () => {
  assert.equal(getCompanionMode("under_13", true, true), "guided");
  assert.equal(getCompanionMode("teen", false, true), "guardian");
  assert.equal(getCompanionMode("teen", true, true), "ready");
  assert.equal(getCompanionMode("adult", false, true), "ready");
  assert.equal(getCompanionMode("senior", false, false), "offline");
});

test("permintaan yang tidak wajar ditolak dan riwayat dibatasi", () => {
  assert.equal(parseChatRequest(null), null);
  assert.equal(parseChatRequest({ question: " ", history: [] }), null);
  assert.equal(parseChatRequest({ question: "a".repeat(QUESTION_MAX + 1), history: [] }), null);
  assert.equal(parseChatRequest({ question: "a", history: [{ role: "system", content: "x" }] }), null);
  const history = Array.from({ length: 40 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `${i}` }));
  const parsed = parseChatRequest({ question: " halo ", history });
  assert.equal(parsed?.question, "halo");
  assert.equal(parsed?.history.length, HISTORY_MAX);
  assert.equal(parsed?.history[0].role, "user");
  assert.deepEqual(parseChatRequest({ question: "a", history: history.slice(0, 3) })?.history, []);
});

test("tanda bahaya dikenali", () => {
  for (const text of [
    "aku ingin bunuh diri",
    "rasanya mau mati",
    "aku gak mau hidup lagi",
    "aku menyakiti diri sendiri",
  ]) {
    assert.equal(detectHelp(text), "self", text);
  }
  for (const text of ["aku dipukuli di rumah", "teman dilecehkan", "ayah memukul ibu", "aku diancam", "itu KDRT"]) {
    assert.equal(detectHelp(text), "violence", text);
  }
  for (const text of [
    "bagaimana minta maaf ke ibu",
    "nenek sudah meninggal",
    "ayah sering marah",
    "lampu mati semalam",
  ]) {
    assert.equal(detectHelp(text), null, text);
  }
});

test("kutipan ayat dan hadis ditahan, saran biasa tidak", () => {
  for (const text of [
    "Allah berfirman: “Dan ...”",
    'Rasulullah ﷺ bersabda, "Rida Allah ..."',
    "(QS. Al-Isra: 23)",
    "HR. Tirmidzi",
    "Diriwayatkan oleh Imam Bukhari",
    "Ada hadis yang artinya “Surga ...”",
    "surah Luqman ayat 14",
    "رَبِّ اغْفِرْ لِي",
  ]) {
    assert.ok(hasSacredQuote(text), text);
  }
  for (const text of [
    "Tulis surat untuk Ibu.",
    "Baca doanya di halaman Doa, atau tanyakan kepada ustaz.",
    "Kamu bisa membaca Al-Qur'an bersama setelah Magrib.",
    BLOCKED_ANSWER,
  ]) {
    assert.ok(!hasSacredQuote(text), text);
  }
});

test("baris LIHAT dipisah dan tidak sempat terlihat", () => {
  assert.deepEqual(splitAnswer("**Halo**\n\nLIHAT: surat, doa-orang-tua"), {
    text: "Halo",
    refs: ["surat", "doa-orang-tua"],
  });
  assert.equal(splitAnswer("Halo\nLIH").text, "Halo");
  assert.equal(splitAnswer("Halo\nLangkah").text, "Halo\nLangkah");
});

test("pertanyaan pilihan: tanpa kutipan, topik lengkap, dan halaman yang ada", () => {
  const known = [read("academy/lessons.ts"), read("doa/topics.ts"), read("companion/refs.ts")].join("\n");
  for (const [id, { answer, child, refs }] of Object.entries(GUIDES)) {
    for (const text of [answer, child?.answer ?? ""]) assert.ok(!hasSacredQuote(text), id);
    for (const ref of refs) {
      const key = ref.replace(/^(pelajaran|doa)-/, "");
      assert.ok(known.includes(`"${key}": {`) || known.includes(`${key}: {`) || known.includes(`id: "${ref}"`), ref);
    }
  }
  const all = getGuides({ isChild: false, isIslamic: true });
  assert.deepEqual([...new Set(all.map(({ topic }) => topic))].sort(), Object.keys(COMPANION_TOPICS).sort());
  assert.ok(getGuides({ isChild: true, isIslamic: false }).every(({ topic }) => topic !== "doa"));
});

test("perintah AI memuat batas penting dan menyesuaikan pengguna", () => {
  const { rules, personal } = buildSystemPrompt({ ageGroup: "teen", familyContext: "passed", isIslamic: false }, [
    { id: "surat", label: "Surat", href: "/family/letters" },
  ]);
  for (const part of ["program AI", "fatwa", "SAPA 129", "119 ekstensi 8", "hadis"])
    assert.ok(rules.includes(part), part);
  for (const part of ["13 sampai 17", "wafat", "universal", "surat: Surat"]) assert.ok(personal.includes(part), part);
});

test("kunci API hanya dibaca di server", () => {
  assert.match(read("companion/service.ts"), /^import "server-only";/);
  for (const file of ["ChatRoom", "Welcome", "HistoryPanel"])
    assert.doesNotMatch(read(`companion/${file}.tsx`), /service|process\.env/);
});
