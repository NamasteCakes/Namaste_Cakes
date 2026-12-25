import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import { hashPassword, needsPasswordHashUpgrade, verifyPassword } from "./passwords";
import { hashResetCode, verifyResetCode } from "./passwordResetCrypto";

test("new password hashes use scrypt and verify", () => {
  const hash = hashPassword("a-strong-password");

  assert.match(hash, /^scrypt\$/);
  assert.equal(verifyPassword("a-strong-password", hash), true);
  assert.equal(verifyPassword("a-different-password", hash), false);
  assert.equal(needsPasswordHashUpgrade(hash), false);
});

test("legacy SHA-256 password hashes still verify for login migration", () => {
  const legacyHash = crypto
    .createHash("sha256")
    .update("legacy-passwordcakeshop_salt_secret_2026")
    .digest("hex");

  assert.equal(verifyPassword("legacy-password", legacyHash), true);
  assert.equal(needsPasswordHashUpgrade(legacyHash), true);
});

test("password reset codes are verified against a keyed challenge hash", () => {
  process.env.PASSWORD_RESET_SECRET = "b".repeat(64);
  const codeHash = hashResetCode("challenge-id", "123456");

  assert.equal(verifyResetCode("challenge-id", "123456", codeHash), true);
  assert.equal(verifyResetCode("challenge-id", "654321", codeHash), false);
});
