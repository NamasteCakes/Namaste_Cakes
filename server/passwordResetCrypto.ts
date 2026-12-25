import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "crypto";

export interface ResetEmailContent {
  html: string;
  text: string;
}

export function requirePasswordResetSecret(): string {
  const secret = process.env.PASSWORD_RESET_SECRET;
  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) {
    throw new Error("PASSWORD_RESET_SECRET must be a 64-character hex string generated from 32 random bytes");
  }
  return secret;
}

export function hashResetCode(challengeId: string, code: string): string {
  const secret = requirePasswordResetSecret();
  return createHmac("sha256", secret).update(`password-reset:${challengeId}:${code}`).digest("hex");
}

export function verifyResetCode(challengeId: string, code: string, storedHash: string): boolean {
  const expected = Buffer.from(storedHash, "hex");
  const actual = Buffer.from(hashResetCode(challengeId, code), "hex");
  return expected.length === actual.length && timingSafeEqual(actual, expected);
}

function emailEncryptionKey(secret: string): Buffer {
  return createHmac("sha256", secret).update("password-reset-email-content").digest();
}

export function encryptResetEmailContent(content: ResetEmailContent): string {
  const key = emailEncryptionKey(requirePasswordResetSecret());
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(content), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64")).join(".");
}

export function decryptResetEmailContent(encryptedContent: string): ResetEmailContent {
  const parts = encryptedContent.split(".");
  if (parts.length !== 3) throw new Error("Invalid encrypted reset email content");

  const [iv, authTag, encrypted] = parts.map((part) => Buffer.from(part, "base64"));
  const decipher = createDecipheriv(
    "aes-256-gcm",
    emailEncryptionKey(requirePasswordResetSecret()),
    iv,
  );
  decipher.setAuthTag(authTag);
  const plaintext = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
  const parsed: unknown = JSON.parse(plaintext);
  if (
    !parsed ||
    typeof parsed !== "object" ||
    !("html" in parsed) ||
    !("text" in parsed) ||
    typeof parsed.html !== "string" ||
    typeof parsed.text !== "string"
  ) {
    throw new Error("Invalid decrypted reset email content");
  }
  return { html: parsed.html, text: parsed.text };
}
