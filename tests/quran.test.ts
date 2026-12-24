import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { DHIKR_CATEGORIES } from "../src/features/dhikr/categories.ts";
import { isTasbih } from "../src/features/dhikr/tasbih.ts";
import { VERSES } from "../src/features/doa/verses.ts";
import { BASMALAH, splitBasmalah } from "../src/features/quran/basmalah.ts";
import { JUZ_STARTS, SURAHS, getJuzStartingAt, isAyah, parseSurah } from "../src/features/quran/catalog.ts";
import { findSurahs, normalizeArabic, normalizeLatin, parseReference } from "../src/features/quran/search.ts";

type SurahFile = { arabic: string[]; translation: [string, string?][] };
type Hadith = { arabic: string; translation: string; source: string; grade: string };

const readJson = (path: string) => JSON.parse(readFileSync(new URL(`../src/features/${path}`, import.meta.url), "utf8"));
const quran: SurahFile[] = SURAHS.map(({ number }) => readJson(`quran/data/${number}.json`));
const hadiths: Record<string, Hadith> = readJson("dhikr/hadiths.json");
const fingerprint = (texts: string[]) => createHash("sha256").update(texts.join("\n")).digest("hex");

test("teks agama tidak berubah satu huruf pun", () => {
  // Jika gagal setelah memperbarui sumber, minta teksnya diperiksa lagi sebelum mengganti angka ini.
  assert.equal(fingerprint(quran.flatMap(({ arabic }) => arabic)), "ad97a27278cf36921a2336e2b0fd593e2a503263173a1ced0d2f0241f2c43485");
  assert.equal(fingerprint(quran.flatMap(({ translation }) => translation.map((parts) => parts.join("\n")))), "9fbaf031568734a63849b4eb8136bf2b018a1280ab9a80448da76f3cf003b224");
  assert.equal(
    fingerprint(Object.keys(hadiths).sort().flatMap((id) => [id, ...Object.values(hadiths[id])])),
    "c7f3614836b7c81a6baecb6fdda72c59029c46d4b505124c6e4a2076cbf8a648",
  );
});

test("114 surah dan 6236 ayat, sesuai katalog", () => {
  assert.equal(SURAHS.length, 114);
  assert.equal(quran.reduce((total, { arabic }) => total + arabic.length, 0), 6236);
  quran.forEach(({ arabic, translation }, index) => {
    assert.equal(arabic.length, SURAHS[index].ayahCount, SURAHS[index].name);
    assert.equal(translation.length, SURAHS[index].ayahCount, SURAHS[index].name);
    assert.ok(arabic.every(Boolean) && translation.every(([text]) => text), SURAHS[index].name);
  });
});

test("setiap nomor catatan kaki punya penjelasannya", () => {
  for (const { translation } of quran) {
    for (const [text, footnotes = ""] of translation) {
      for (const [mark] of text.matchAll(/\[\d+\]/g)) assert.ok(footnotes.includes(mark), `${mark} di "${text}"`);
    }
  }
});

test("basmalah dipisah dari ayat pertama, kecuali Al-Fatihah dan At-Taubah", () => {
  quran.forEach(({ arabic }, index) => {
    const { basmalah, first } = splitBasmalah(index + 1, arabic[0]);
    assert.equal(basmalah === undefined, index === 0 || index === 8, SURAHS[index].name);
    assert.ok(first.length > 0);
    assert.equal(basmalah ? `${BASMALAH} ${first}` : first, arabic[0]);
  });
});

test("juz berurutan dan dikenali di ayat awalnya", () => {
  assert.equal(JUZ_STARTS.length, 30);
  JUZ_STARTS.forEach(([surah, ayah], index) => {
    assert.ok(isAyah(surah, ayah));
    assert.equal(getJuzStartingAt(surah, ayah), index + 1);
    if (index === 0) return;
    const [previousSurah, previousAyah] = JUZ_STARTS[index - 1];
    assert.ok(surah > previousSurah || (surah === previousSurah && ayah > previousAyah));
  });
  assert.equal(getJuzStartingAt(2, 2), undefined);
});

test("alamat surah dan ayat yang salah ditolak", () => {
  assert.equal(parseSurah("114")?.name, "An-Nas");
  for (const value of ["0", "115", "002", "2.0", "-1", "abc", ""]) assert.equal(parseSurah(value), undefined, value);
  assert.ok(isAyah(2, 286));
  for (const [surah, ayah] of [[2, 287], [2, 0], [0, 1], [115, 1], [1.5, 1], [1, 1.5]]) assert.ok(!isAyah(surah, ayah));
});

test("pencarian surah dan nomor ayat", () => {
  assert.deepEqual(findSurahs("al isra").map(({ number }) => number), [17]);
  assert.deepEqual(findSurahs("YASIN").map(({ number }) => number), [36]);
  assert.deepEqual(findSurahs("36").map(({ number }) => number), [36]);
  assert.deepEqual(findSurahs("  "), []);
  for (const query of ["2:255", "2 255", "Al-Baqarah 255", "QS. Al-Baqarah: 255", "surat al baqarah ayat 255"]) {
    assert.deepEqual(parseReference(query), { surah: 2, ayah: 255 }, query);
  }
  assert.equal(parseReference("2:287"), undefined);
  assert.equal(parseReference("sabar"), undefined);
});

test("huruf dengan dan tanpa tanda baca dianggap sama saat mencari", () => {
  assert.equal(normalizeLatin("Al-Isrā’"), "al isra");
  assert.equal(normalizeArabic("الرَّحْمَٰنِ"), "الرحمن");
  assert.equal(normalizeArabic("إِيَّاكَ"), normalizeArabic("اياك"));
});

test("ayat di halaman doa sama persis dengan teks lengkapnya", () => {
  for (const { reference, arabic, translation } of Object.values(VERSES)) {
    const [surah, ayah] = reference.split(":").map(Number);
    const file = quran[surah - 1];
    assert.equal(arabic, splitBasmalah(surah, file.arabic[ayah - 1]).first, reference);
    assert.equal(translation, file.translation[ayah - 1][0], reference);
  }
});

test("setiap zikir punya teks, sumber, dan derajat yang diterima", () => {
  for (const { items } of Object.values(DHIKR_CATEGORIES)) {
    for (const { hadith } of items) {
      const { arabic, translation, source, grade } = hadiths[hadith];
      assert.ok(arabic && translation && source);
      assert.match(grade, /sahih|hasan/i, String(hadith));
    }
  }
});

test("jumlah bacaan hanya ada jika disebut di hadisnya", () => {
  const words: Record<number, RegExp> = { 3: /tiga kali/i, 33: /(33|tiga puluh tiga)/i, 100: /(100|seratus) (kali|kebaikan)/i };
  for (const { items } of Object.values(DHIKR_CATEGORIES)) {
    for (const { hadith, repeat } of items as { hadith: number; repeat?: number }[]) {
      if (repeat) assert.match(hadiths[hadith].translation, words[repeat], String(hadith));
    }
  }
});

test("hitungan tasbih yang tidak masuk akal ditolak", () => {
  assert.ok(isTasbih({ count: 0, target: null, vibrate: true }));
  assert.ok(isTasbih({ count: 34, target: 33, vibrate: false }));
  for (const wrong of [{ count: -1 }, { count: 1.5 }, { target: 0 }, { target: 10_001 }]) {
    assert.ok(!isTasbih({ count: 1, target: 33, vibrate: true, ...wrong }));
  }
});
