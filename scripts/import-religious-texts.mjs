/**
 * Menyalin teks Al-Qur'an, terjemahan, dan hadis dari berkas sumber ke dalam aplikasi, tanpa mengubah isinya.
 *
 * Unduh dulu tiga berkas ini ke satu folder:
 * - arabic.json      https://raw.githubusercontent.com/fawazahmed0/quran-api/1/editions/ara-quransimple.json
 * - translation.csv  https://quranenc.com/downloads/csv/indonesian_affairs_v1.0.1-csv.1.csv
 * - hadith.csv       https://hadeethenc.com/downloads/csv/HadeethEnc.com_id-v1.22.0.csv
 *
 * Lalu jalankan: node scripts/import-religious-texts.mjs <folder>
 * Setelah itu perbarui sidik jari di tests/quran.test.ts dan minta teksnya diperiksa lagi.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

const { positionals } = parseArgs({ allowPositionals: true });
if (!positionals[0]) throw new Error("Sebutkan folder berisi berkas sumber.");
const read = (name) => readFileSync(join(positionals[0], name), "utf8");

/** Hadis yang dipakai di halaman Zikir. Urutan dan kategorinya diatur di src/features/dhikr/categories.ts. */
const HADITHS = [
  5490, 3008, 5503, 6082, 6093, 5508, 6203, 65102, 10948, 10950, 3518, 4808, 4809, 10576, 5377, 65087, 5475, 5507, 5516,
  65905, 4716,
];

/** Hadis di halaman Kisah teladan. Dipakai di src/features/stories/stories.ts. */
const STORY_HADITHS = [3436, 3493, 10417, 5911, 3502, 4940, 3753];

/** Pembaca CSV sederhana: tanda kutip ganda membungkus kolom, dan "" berarti satu tanda kutip. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let isQuoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (isQuoted) {
      if (char !== '"') cell += char;
      else if (text[index + 1] === '"') cell += text[++index];
      else isQuoted = false;
    } else if (char === '"') isQuoted = true;
    else if (char === "," || char === "\n") {
      row.push(cell);
      cell = "";
      if (char === "\n") {
        rows.push(row);
        row = [];
      }
    } else if (char !== "\r") cell += char;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

const surahs = Array.from({ length: 114 }, () => ({ arabic: [], translation: [] }));
for (const { chapter, verse, text } of JSON.parse(read("arabic.json")).quran) {
  if (surahs[chapter - 1].arabic.push(text) !== verse) throw new Error(`Urutan ayat Arab salah di ${chapter}:${verse}`);
}
for (const [id, surah, ayah, translation, footnotes] of parseCsv(read("translation.csv"))) {
  if (!/^\d+$/.test(id)) continue;
  const count = surahs[surah - 1].translation.push(footnotes ? [translation, footnotes] : [translation]);
  if (count !== Number(ayah)) throw new Error(`Urutan terjemahan salah di ${surah}:${ayah}`);
}

const quranFolder = "src/features/quran/data";
mkdirSync(quranFolder, { recursive: true });
let total = 0;
surahs.forEach((surah, index) => {
  if (surah.arabic.length !== surah.translation.length) throw new Error(`Jumlah ayat surah ${index + 1} tidak sama`);
  total += surah.arabic.length;
  writeFileSync(join(quranFolder, `${index + 1}.json`), `${JSON.stringify(surah, null, 1)}\n`);
});
if (total !== 6236) throw new Error(`Jumlah ayat ${total}, seharusnya 6236`);

const rows = parseCsv(read("hadith.csv"));
const header = rows.find(([first]) => first === "id");
const records = new Map(rows.map((row) => [row[0], Object.fromEntries(header.map((name, index) => [name, row[index]]))]));
const pickHadiths = (ids) => Object.fromEntries(
  ids.map((id) => {
    const record = records.get(String(id));
    if (!record) throw new Error(`Hadis ${id} tidak ada di berkas sumber`);
    const { hadith_text_ar: arabic, hadith_text: translation, takhrij: source, grade } = record;
    return [id, { arabic, translation, source, grade }];
  }),
);
const writeHadiths = (feature, ids) =>
  writeFileSync(`src/features/${feature}/hadiths.json`, `${JSON.stringify(pickHadiths(ids), null, 1)}\n`);
writeHadiths("dhikr", HADITHS);
writeHadiths("stories", STORY_HADITHS);
console.log(`Selesai: 114 surah, ${total} ayat, ${HADITHS.length + STORY_HADITHS.length} hadis.`);
