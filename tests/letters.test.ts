import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  buildTemplate,
  getTemplateIds,
  LETTER_STATUSES,
  RECIPIENTS,
  TITLE_MAX,
  validateLetter,
} from "../src/features/letters/config.ts";
import { BODY_MAX, fromParagraphs, groupBlocks, parseContent, toPlainText } from "../src/features/letters/content.ts";
import { buildLettersFile } from "../src/features/letters/export.ts";

const sql = readFileSync(new URL("../supabase/migrations/20261225110000_parent_letters.sql", import.meta.url), "utf8");

test("pilihan surat sama dengan aturan database", () => {
  const read = (column: string) => sql.match(new RegExp(`${column} in \\(([^)]*)\\)`))?.[1].match(/[a-z]+/g);
  assert.deepEqual(read("recipient"), Object.keys(RECIPIENTS));
  assert.deepEqual(read("status"), Object.keys(LETTER_STATUSES));
  assert.ok(sql.includes(`char_length(body) <= ${BODY_MAX}`));
  assert.ok(sql.includes(`char_length(title) <= ${TITLE_MAX}`));
});

test("isi surat hanya menerima bentuk yang dikenal", () => {
  assert.deepEqual(parseContent("<b>bukan data</b>"), []);
  assert.deepEqual(
    parseContent([
      null,
      { type: "script", spans: [{ text: "a", bold: "ya", onclick: "x" }, { text: 5 }, "b"] },
      { type: "item", spans: [{ text: "b", italic: true }] },
    ]),
    [
      { type: "paragraph", spans: [{ text: "a" }] },
      { type: "item", spans: [{ text: "b", italic: true }] },
    ],
  );
});

test("teks biasa dan daftar", () => {
  const content = parseContent([
    { type: "paragraph", spans: [{ text: "Untuk " }, { text: "Ibu", bold: true }] },
    { type: "item", spans: [{ text: "Satu" }] },
    { type: "item", spans: [{ text: "Dua" }] },
  ]);
  assert.equal(toPlainText(content), "Untuk Ibu\n• Satu\n• Dua");
  assert.deepEqual(
    groupBlocks(content).map(({ type, blocks }) => [type, blocks.length]),
    [
      ["paragraph", 1],
      ["item", 2],
    ],
  );
});

test("batas panjang surat", () => {
  assert.equal(validateLetter("Terima kasih", fromParagraphs(["a".repeat(BODY_MAX)])), undefined);
  assert.match(validateLetter("", fromParagraphs(["a".repeat(BODY_MAX + 1)])) ?? "", /maksimal 6000/);
  assert.match(validateLetter("a".repeat(TITLE_MAX + 1), []) ?? "", /Judul/);
});

test("awalan surat memakai nama penerima dan menghormati pilihan konten", () => {
  for (const id of getTemplateIds("together")) {
    const universal = buildTemplate(id, "wali", { isIslamic: false, isChild: false });
    assert.doesNotMatch(universal.paragraphs.join(" "), /Allah/, id);
    if (id !== "kosong") assert.match(universal.paragraphs.join(" "), /Wali/, id);
  }
});

test("berkas unduhan memuat setiap surat", () => {
  const letters = [
    { title: "", recipient: "ayah" as const, body: "Halo\nAyah" },
    { title: "Maaf", recipient: "ibu" as const, body: "Maaf ya" },
  ];
  const text = buildLettersFile(letters, "Aisyah", "2026-12-24");
  assert.match(text, /24 Desember 2026, 2 surat/);
  assert.match(text, /Surat untuk Ayah\r\nUntuk Ayah\r\n\r\nHalo\r\nAyah\r\n\r\nAisyah/);
});
