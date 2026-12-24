import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSONS } from "../src/features/academy/lessons.ts";
import { getFamilySpace } from "../src/features/care/space.ts";
import {
  getMessageTemplates,
  getWhatsAppLink,
  hasBlank,
  MESSAGE_KINDS,
  MESSAGE_MAX,
  type MessageKind,
} from "../src/features/messages/config.ts";

const CONTEXTS = ["together", "apart", "passed", "unspecified"] as const;
const CONTENTS = ["islamic", "universal"] as const;

test("ruang keluarga: isinya sesuai keadaan dan pilihan konten", () => {
  for (const family_context of CONTEXTS) {
    for (const content of CONTENTS) {
      const { tiles, lesson, shortcut } = getFamilySpace({ family_context, content });
      const paths = tiles.map(({ href }) => href);
      assert.ok(tiles.length >= 2);
      assert.equal(new Set(tiles.map(({ label }) => label)).size, tiles.length);
      assert.equal(
        paths.some((href) => href.startsWith("/doa")),
        content === "islamic",
      );
      assert.ok(!lesson || LESSONS[lesson.id].title === lesson.label);
      assert.equal(Boolean(shortcut), family_context === "apart" || family_context === "passed");
      if (family_context === "passed") {
        assert.ok(!paths.some((href) => /messages|contacts|kesehatan|contact/.test(href)), "tanpa ajakan menghubungi");
        assert.ok(content === "islamic" || !/doa/i.test(shortcut ?? ""));
      }
    }
  }
});

test("contoh pesan: selalu ada, menyebut penerima, dan sesuai pilihan", () => {
  for (const kind of Object.keys(MESSAGE_KINDS) as MessageKind[]) {
    for (const ageGroup of ["under_13", "teen", "adult", "senior"] as const) {
      for (const familyContext of CONTEXTS) {
        const audience = { to: "Ibu", ageGroup, familyContext };
        const islamic = getMessageTemplates(kind, { ...audience, content: "islamic" });
        const universal = getMessageTemplates(kind, { ...audience, content: "universal" });
        assert.ok(islamic.length >= 2 && universal.length >= 2);
        assert.equal(new Set(islamic).size, islamic.length);
        assert.ok([...islamic, ...universal].every((text) => text.includes("Ibu") && text.length < MESSAGE_MAX));
        assert.ok(!universal.some((text) => /Allah|mendoakan/.test(text)));
        assert.ok(familyContext === "apart" || !islamic.some((text) => text.includes("kangen")));
      }
    }
  }
});

test("tautan WhatsApp: nomor memakai kode negara dan tulisan aman di alamat", () => {
  assert.equal(
    getWhatsAppLink("Halo & apa kabar?", "081234567890"),
    "https://wa.me/6281234567890?text=Halo%20%26%20apa%20kabar%3F",
  );
  assert.equal(getWhatsAppLink("Halo\nIbu"), "https://wa.me/?text=Halo%0AIbu");
  assert.equal(hasBlank("Aku senang ..."), true);
  assert.equal(hasBlank("Aku senang."), false);
});
