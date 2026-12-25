import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  AGE_CONFIG,
  getAccessibility,
  getDashboard,
  getRecommendedLessons,
  getSections,
  getTileIds,
  isTileFor,
  MAX_TILES,
  MIN_TILES,
  type TileId,
} from "../src/features/personalization/config.ts";

const AGES = ["under_13", "teen", "adult", "senior"] as const;
const CONTENTS = ["islamic", "universal"] as const;

test("Beranda: setiap usia punya misi, pintasan, dan tidak ada bagian yang tampil dua kali", () => {
  for (const ageGroup of AGES) {
    for (const content of CONTENTS) {
      for (const goals of [null, [], ["tantangan"]] as const) {
        for (const familyContext of ["apart", "passed"] as const) {
          const sections = getSections(getDashboard({ ageGroup, content, goals, familyContext }));
          assert.equal(sections.filter((section) => section === "family").length, 1, "satu pintasan keluarga");
          assert.equal(new Set(sections).size, sections.length, `${ageGroup} ${content} ${familyContext}`);
        }
        const all = getSections(getDashboard({ ageGroup, content, goals, familyContext: "together" }));
        assert.equal(new Set(all).size, all.length, `${ageGroup} ${content}`);
        assert.ok(all.includes("missions") && all.includes("tiles") && all.includes("journey"));
        assert.ok(content === "islamic" || !all.includes("prayer"), "konten universal tanpa jadwal salat");
        assert.ok(content === "islamic" || !all.includes("story"), "konten universal tanpa kisah");
        assert.ok(!goals?.length || all.includes("challenge"), "tujuan tantangan memunculkan 30 Hari");
      }
    }
  }
});

test("Beranda: susunan berbeda untuk tiap usia", () => {
  const layouts = AGES.map((ageGroup) =>
    JSON.stringify(getDashboard({ ageGroup, content: "islamic", goals: null, familyContext: "unspecified" })),
  );
  assert.equal(new Set(layouts).size, AGES.length);
});

test("ukuran teks mengikuti usia sampai pengguna memilih sendiri", () => {
  assert.equal(getAccessibility("senior", null).textSize, "large");
  assert.equal(getAccessibility("adult", null).textSize, "normal");
  assert.equal(getAccessibility("senior", { text_size: "normal", motion: null }).textSize, "normal");
  assert.equal(getAccessibility("under_13", { text_size: "xlarge", motion: "reduced" }).motion, "reduced");
});

test("pelajaran yang disarankan benar-benar ada", () => {
  // lessons.ts memakai ikon React, jadi kuncinya dibaca dari teks berkas.
  const source = readFileSync(new URL("../src/features/academy/lessons.ts", import.meta.url), "utf8");
  for (const ageGroup of AGES) {
    for (const context of ["together", "apart", "passed", "unspecified"] as const) {
      for (const id of getRecommendedLessons(ageGroup, context)) assert.ok(source.includes(`"${id}": {`), id);
    }
  }
  assert.equal(getRecommendedLessons("under_13", "apart")[0], "adab-sehari-hari");
  assert.equal(getRecommendedLessons("adult", "passed")[0], "mengenang-orang-tua");
});

test("jumlah misi per hari sama dengan aturan di database", () => {
  const sql = readFileSync(
    new URL("../supabase/migrations/20261224120000_age_experience.sql", import.meta.url),
    "utf8",
  );
  const [, senior, others] = sql.match(/when 'senior' then (\d) else (\d) end/) ?? [];
  for (const age of AGES) assert.equal(AGE_CONFIG[age].missionsPerDay, Number(age === "senior" ? senior : others));
});

/** Kunci pintasan yang diterima database. */
const migration = readFileSync(
  new URL("../supabase/migrations/20261227090000_programs_orders.sql", import.meta.url),
  "utf8",
);
const DATABASE_TILES = migration.match(/shortcuts <@ '\{([^}]+)\}'::text\[\]/)![1].split(",") as TileId[];

test("pintasan: kunci di database sama dengan yang dikenal aplikasi", () => {
  // tiles.ts memakai ikon React, jadi kuncinya dibaca dari teks berkas.
  const source = readFileSync(new URL("../src/features/personalization/tiles.ts", import.meta.url), "utf8");
  const known = [...source.matchAll(/^  (\w+): \{ href/gm)].map(([, id]) => id);
  assert.deepEqual([...DATABASE_TILES].sort(), known.sort());
});

test("pintasan bawaan sah untuk usia dan kontennya", () => {
  for (const ageGroup of AGES) {
    for (const content of CONTENTS) {
      const ids = getTileIds(ageGroup, content, null);
      assert.ok(ids.length >= MIN_TILES && ids.length <= MAX_TILES);
      assert.ok(ids.every((id) => isTileFor(id, content, ageGroup) && DATABASE_TILES.includes(id)));
    }
  }
});

test("pintasan pilihan sendiri mengikuti urutan, dan yang tidak cocok dilewati", () => {
  assert.deepEqual(getTileIds("adult", "islamic", ["journal", "quran", "letters"]), ["journal", "quran", "letters"]);
  // Setelah pindah ke konten universal, tersisa kurang dari tiga, jadi kembali ke bawaan.
  assert.deepEqual(getTileIds("adult", "universal", ["quran", "dhikr", "letters"]), AGE_CONFIG.adult.tiles.universal);
  assert.ok(!getTileIds("under_13", "islamic", ["companion", "journal", "letters", "habits"]).includes("companion"));
});
