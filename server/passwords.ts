import crypto from "crypto";

const PASSWORD_KEY_BYTES = 64;
const LEGACY_PASSWORD_SALT = "cakeshop_salt_secret_2026";
const SCRYPT_PARAMETERS = { N: 16384, r: 8, p: 1 };

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, PASSWORD_KEY_BYTES, SCRYPT_PARAMETERS);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (storedHash.startsWith("scrypt$")) {
    const [, saltHex, hashHex] = storedHash.split("$");
    if (!/^[a-f0-9]{32}$/i.test(saltHex || "") || !/^[a-f0-9]{128}$/i.test(hashHex || "")) {
      return false;
    }

    const expected = Buffer.from(hashHex, "hex");
    const actual = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), expected.length, SCRYPT_PARAMETERS);
    return crypto.timingSafeEqual(actual, expected);
  }

  if (!/^[a-f0-9]{64}$/i.test(storedHash)) return false;
  const legacyHash = crypto
    .createHash("sha256")
    .update(password + LEGACY_PASSWORD_SALT)
    .digest();
  return crypto.timingSafeEqual(legacyHash, Buffer.from(storedHash, "hex"));
}

export function needsPasswordHashUpgrade(storedHash: string): boolean {
  return !storedHash.startsWith("scrypt$");
}
