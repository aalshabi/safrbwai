/**
 * Normalizes an email address for storage, or returns null when it cannot be
 * one. Deliberately conservative: it rejects what is clearly not an address
 * rather than trying to prove an address exists — only a confirmation message
 * can do that.
 *
 * Arabic-Indic digits are converted first, because a keyboard set to Arabic
 * produces them inside addresses that are otherwise valid.
 */
const ARABIC_DIGITS = /[٠-٩۰-۹]/g;

function toLatinDigits(value: string): string {
  return value.replace(ARABIC_DIGITS, (d) => String(((d.charCodeAt(0) - 0x0660) % 0x90) % 10));
}

export const MAX_EMAIL_LENGTH = 254; // RFC 5321 path limit

export function normalizeEmail(input: string): string | null {
  // Only the surrounding whitespace is removed. Stripping whitespace INSIDE the
  // address would silently turn "user name@x.com" into "username@x.com" — a
  // different address, and possibly someone else's. Reject it instead.
  const compact = toLatinDigits(input).trim();
  if (compact.length === 0 || compact.length > MAX_EMAIL_LENGTH) return null;
  if (/\s/.test(compact)) return null;

  const at = compact.lastIndexOf("@");
  if (at <= 0 || at === compact.length - 1) return null;

  const local = compact.slice(0, at);
  const domain = compact.slice(at + 1).toLowerCase();

  // local part: printable, no spaces, no further "@", not starting/ending with a dot
  if (local.length > 64) return null;
  if (/[^A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]/.test(local)) return null;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return null;

  // domain: labels of letters/digits/hyphens, a dot, and a TLD of 2+ letters
  if (domain.length > 253) return null;
  if (!/^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) return null;

  // The local part keeps its case (some servers are case-sensitive);
  // the domain is always case-insensitive, so it is lowered.
  return `${local}@${domain}`;
}
