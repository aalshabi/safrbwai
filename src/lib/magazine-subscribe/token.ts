import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * An unsubscribe link must satisfy three things at once:
 *
 *  1. It cannot be forged. Anyone who can guess a link can remove someone
 *     else's address, so the address is signed with a server-side secret.
 *  2. It needs no lookup table. The address travels inside the token, so
 *     leaving works even if the row is gone or the table is rebuilt.
 *  3. It never expires. People unsubscribe from the oldest message in their
 *     inbox; a token that times out turns into a dead link and a complaint.
 *
 * Format: base64url(email) "." base64url(HMAC-SHA256(email))
 * The address is readable by anyone holding the link — which is the person we
 * mailed it to. It is not secret from them; it is only unforgeable by others.
 */

const SEPARATOR = ".";

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

function sign(email: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(email, "utf8").digest();
}

export function createUnsubscribeToken(email: string, secret: string): string {
  return `${b64url(email)}${SEPARATOR}${b64url(sign(email, secret))}`;
}

/**
 * Returns the address the token was issued for, or null when the token is
 * malformed or the signature does not match. Never throws: a bad link is an
 * ordinary outcome, not an exception.
 */
export function verifyUnsubscribeToken(token: string, secret: string): string | null {
  if (!token || token.length > 1_024) return null;
  const parts = token.split(SEPARATOR);
  if (parts.length !== 2) return null;
  const [encodedEmail, encodedSignature] = parts;
  if (!encodedEmail || !encodedSignature) return null;

  let email: string;
  let provided: Buffer;
  try {
    email = Buffer.from(encodedEmail, "base64url").toString("utf8");
    provided = Buffer.from(encodedSignature, "base64url");
  } catch {
    return null;
  }
  if (!email) return null;

  const expected = sign(email, secret);
  // Length check first: timingSafeEqual throws on a length mismatch.
  if (provided.length !== expected.length) return null;
  if (!timingSafeEqual(provided, expected)) return null;
  return email;
}
