import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getPasswordStrength,
  normalizeEmail,
  validateEmail,
  validateName,
  validateNewPassword,
} from "../src/lib/validations/auth.ts";

test("email: menerima format benar dan menolak yang salah", () => {
  for (const email of ["aisyah@contoh.com", " Umar@Sekolah.sch.id ", "a+b@x.co"]) {
    assert.equal(validateEmail(email), undefined, email);
  }
  for (const email of ["", "aisyah", "a@b", "a@b..com", "a b@c.com", "a@@b.com"]) {
    assert.ok(validateEmail(email), email);
  }
  assert.equal(normalizeEmail(" Umar@Contoh.COM "), "umar@contoh.com");
});

test("nama: menerima nama Indonesia dan menolak angka", () => {
  for (const name of ["Siti Nur'aini", "H. Abdul Rahman, S.Pd", "Müller-Ali"]) {
    assert.equal(validateName(name), undefined, name);
  }
  for (const name of ["", " ", "A", "Umar123", "<b>", "a".repeat(81)]) {
    assert.ok(validateName(name), name);
  }
});

test("kata sandi: minimal 8 karakter, berisi huruf dan angka", () => {
  assert.equal(validateNewPassword("sayangibu7"), undefined);
  for (const password of ["", "abc123", "hanyahuruf", "1234567890", "a1" + "x".repeat(71)]) {
    assert.ok(validateNewPassword(password), password);
  }
});

test("kekuatan kata sandi", () => {
  assert.equal(getPasswordStrength(""), null);
  assert.equal(getPasswordStrength("abc")?.label, "Lemah");
  assert.equal(getPasswordStrength("aaaaaaa1")?.label, "Lemah");
  assert.equal(getPasswordStrength("sayangibu7")?.label, "Cukup");
  assert.equal(getPasswordStrength("SayangIbu-77")?.label, "Kuat");
});
