import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ACTIVITY_KINDS,
  APPRECIATION_IDEAS,
  RELATIONS,
  getActivityKinds,
  validateAppreciation,
  validateFamilyCode,
  validateFamilyName,
  validateRelation,
  validateTarget,
} from "../src/features/family-room/config.ts";

const migration = readFileSync("supabase/migrations/20261225080000_family_room.sql", "utf8");
const listIn = (column: string) =>
  migration
    .match(new RegExp(`check \\(${column} in \\(([^)]+)\\)`))![1]
    .match(/[a-z]+/g)!
    .sort();

test("pilihan di aplikasi sama dengan aturan database", () => {
  assert.deepEqual(listIn("relation"), Object.keys(RELATIONS).sort());
  assert.deepEqual(listIn("kind"), Object.keys(ACTIVITY_KINDS).sort());
});

test("ibadah hanya ditawarkan untuk konten Islami", () => {
  assert.ok(getActivityKinds("islamic").includes("ibadah"));
  assert.ok(!getActivityKinds("universal").includes("ibadah"));
});

test("isian Ruang Keluarga diperiksa", () => {
  assert.ok(validateFamilyName(" a "));
  assert.equal(validateFamilyName("Keluarga Cemara"), undefined);
  assert.ok(validateRelation("toString"));
  assert.equal(validateRelation("ibu"), undefined);
  assert.equal(validateFamilyCode("abcd-2345"), undefined);
  assert.ok(validateFamilyCode("abcd"));
  for (const value of ["", "0", "101", "2.5", "-1"]) assert.ok(validateTarget(value), value);
  assert.equal(validateTarget("100"), undefined);
  assert.ok(validateAppreciation("a".repeat(201)));
  for (const idea of APPRECIATION_IDEAS) assert.equal(validateAppreciation(idea), undefined);
});
