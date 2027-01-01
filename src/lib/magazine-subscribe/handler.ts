import { ipAddress } from "@vercel/functions";
import type { RateLimiter } from "@/lib/offer-pipeline/api/rate-limit";
import { normalizeEmail } from "./email";
import type { Interests, SubscriberStore } from "./store";

export const SUBSCRIBE_MAX_BODY_BYTES = 1_024;
const ALLOWED_SOURCES = ["magazine", "insights", "guides", "home", "footer"] as const;
export type Source = (typeof ALLOWED_SOURCES)[number];

type Code =
  | "BAD_REQUEST"
  | "INVALID_EMAIL"
  | "CONSENT_REQUIRED"
  | "NOTHING_SELECTED"
  | "RATE_LIMIT_EXCEEDED"
  | "SUBSCRIBE_DISABLED"
  | "UNAVAILABLE";
type Message = { ar: string; en: string };

const MESSAGES = {
  success: {
    ar: "تم اشتراكك. يصلك العدد القادم على بريدك.",
    en: "You're subscribed. The next issue will arrive by email.",
  },
  invalid: { ar: "تعذّر قراءة الطلب.", en: "The request could not be read." },
  email: {
    ar: "اكتب بريدًا إلكترونيًا صحيحًا.",
    en: "Enter a valid email address.",
  },
  consent: {
    ar: "يلزم الموافقة على استقبال الرسائل على بريدك.",
    en: "Please agree to receive messages by email.",
  },
  nothing: {
    ar: "اشترك في المجلة الشهرية لاستقبال الأعداد الجديدة.",
    en: "Subscribe to the monthly magazine to receive new issues.",
  },
  rateLimited: {
    ar: "محاولات كثيرة خلال وقت قصير. حاول بعد قليل.",
    en: "Too many attempts. Try again shortly.",
  },
  disabled: {
    ar: "الاشتراك غير متاح حاليًا.",
    en: "Subscriptions are not available right now.",
  },
  unavailable: {
    ar: "تعذّر إتمام الاشتراك الآن. حاول مرة أخرى لاحقًا.",
    en: "Signup could not be completed now. Try again later.",
  },
} as const;

function json(
  status: number,
  body: { ok: true; message: Message } | { ok: false; error: { code: Code; message: Message } },
  headers?: Record<string, string>,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });
}
const fail = (status: number, code: Code, message: Message, headers?: Record<string, string>) =>
  json(status, { ok: false, error: { code, message } }, headers);

function clientKey(request: Request): string {
  return (
    ipAddress(request) ||
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/** Reads the body, cancelling the stream once it passes the limit; null when too large. */
async function readLimitedText(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > SUBSCRIBE_MAX_BODY_BYTES) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > SUBSCRIBE_MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

interface Dependencies {
  store: SubscriberStore | null;
  rateLimiter: RateLimiter;
  now?: () => Date;
}

/**
 * POST { email, magazine, news, consent: true, source, website: "" }.
 *
 * `website` is a hidden honeypot: a filled one is answered as success and
 * dropped, so a bot cannot tell it was caught. The address is never logged —
 * not on success and not on failure.
 */
export function createSubscribeHandler({ store, rateLimiter, now = () => new Date() }: Dependencies) {
  return async function handleSubscribe(request: Request): Promise<Response> {
    if (!store) return fail(503, "SUBSCRIBE_DISABLED", MESSAGES.disabled);

    const rate = rateLimiter.check(clientKey(request));
    if (!rate.allowed) {
      return fail(429, "RATE_LIMIT_EXCEEDED", MESSAGES.rateLimited, {
        "retry-after": String(rate.retryAfterSeconds),
      });
    }
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return fail(400, "BAD_REQUEST", MESSAGES.invalid);
    }

    const text = await readLimitedText(request);
    if (text === null) return fail(400, "BAD_REQUEST", MESSAGES.invalid);
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return fail(400, "BAD_REQUEST", MESSAGES.invalid);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return fail(400, "BAD_REQUEST", MESSAGES.invalid);
    }

    const { email, magazine, news, consent, source, website, ...rest } = body as Record<string, unknown>;
    if (Object.keys(rest).length > 0 || typeof email !== "string") {
      return fail(400, "BAD_REQUEST", MESSAGES.invalid);
    }

    // Caught bot: answer exactly like a success and store nothing.
    if (typeof website === "string" && website.trim() !== "") {
      return json(200, { ok: true, message: MESSAGES.success });
    }
    if (consent !== true) return fail(400, "CONSENT_REQUIRED", MESSAGES.consent);

    // News delivery is not available. Never collect consent for a message
    // that this system cannot send.
    if (news === true) return fail(400, "BAD_REQUEST", MESSAGES.invalid);
    const interests: Interests = { magazine: magazine !== false, news: false };
    if (!interests.magazine) {
      return fail(400, "NOTHING_SELECTED", MESSAGES.nothing);
    }

    const normalized = normalizeEmail(email);
    if (!normalized) return fail(400, "INVALID_EMAIL", MESSAGES.email);

    const where: Source =
      typeof source === "string" && (ALLOWED_SOURCES as readonly string[]).includes(source)
        ? (source as Source)
        : "magazine";

    try {
      await store.subscribe(normalized, interests, now(), where);
    } catch {
      console.error(JSON.stringify({ event: "magazine_subscribe_failed" }));
      return fail(502, "UNAVAILABLE", MESSAGES.unavailable);
    }
    return json(200, { ok: true, message: MESSAGES.success });
  };
}
