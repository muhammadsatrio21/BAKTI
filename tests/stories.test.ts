import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { AGE_GROUPS, FAMILY_CONTEXTS, type AgeGroup, type FamilyContext } from "../src/features/profile/options.ts";
import { isAyah } from "../src/features/quran/catalog.ts";
import { STORIES, getFeaturedStory, getStories } from "../src/features/stories/stories.ts";

type Hadith = { arabic: string; translation: string; source: string; grade: string };
const hadiths: Record<string, Hadith> = JSON.parse(
  readFileSync(new URL("../src/features/stories/hadiths.json", import.meta.url), "utf8"),
);
const ages = Object.keys(AGE_GROUPS) as AgeGroup[];

test("setiap bagian kisah punya ayat yang ada atau hadis yang sahih", () => {
  for (const [id, { parts }] of Object.entries(STORIES)) {
    assert.match(id, /^[a-z0-9-]{3,60}$/);
    assert.ok(parts.length > 0, id);
    for (const { source } of parts) {
      if ("hadith" in source) {
        const hadith = hadiths[source.hadith];
        assert.ok(hadith?.arabic && hadith.translation && hadith.source, id);
        assert.match(hadith.grade, /sahih|hasan/i, id);
      } else {
        const [surah, from, to] = source.quran;
        assert.ok(isAyah(surah, from) && isAyah(surah, to) && from <= to, id);
      }
    }
  }
});

test("teks hadis kisah tidak berubah satu huruf pun", () => {
  const texts = Object.keys(hadiths)
    .sort()
    .flatMap((id) => [id, ...Object.values(hadiths[id])]);
  assert.equal(
    createHash("sha256").update(texts.join("\n")).digest("hex"),
    "b82e64e879c0f53e484ac48573a0293a091f3dde243e25e9cfe2e014bb0c01b9",
  );
});

test("anak dan remaja tidak menerima kisah khusus dewasa", () => {
  const idsFor = (age: AgeGroup) => getStories(age).map(([id]) => id);
  assert.ok(!idsFor("under_13").includes("tiga-orang-di-gua") && !idsFor("teen").includes("tiga-orang-di-gua"));
  assert.ok(!idsFor("under_13").includes("ibrahim-dan-ayahnya"));
  assert.ok(idsFor("adult").includes("tiga-orang-di-gua"));
});

test("kisah utama selalu boleh dibaca usianya, dan berganti setelah dibaca", () => {
  for (const age of ages) {
    const allowed = getStories(age).map(([id]) => id);
    for (const context of Object.keys(FAMILY_CONTEXTS) as FamilyContext[]) {
      const first = getFeaturedStory(age, context, new Set());
      const second = getFeaturedStory(age, context, new Set([first]));
      assert.ok(allowed.includes(first) && allowed.includes(second) && first !== second, `${age} ${context}`);
      assert.equal(getFeaturedStory(age, context, new Set(allowed)), first);
    }
  }
});
