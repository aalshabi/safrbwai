import { getSubscribeConfig, type SubscribeConfig } from "./config";
import { SupabaseSubscriberStore, type SubscriberStore } from "./store";
import { verifyUnsubscribeToken } from "./token";

/**
 * Unsubscribing is a POST, never a GET, and that is not a style choice.
 *
 * Mail clients, corporate link scanners and chat previews fetch every URL in a
 * message to check it. If GET removed the address, a reader who never clicked
 * anything would be unsubscribed by their own employer's security filter. So
 * GET /unsubscribe renders a page with a button, and only the button's POST
 * removes the row.
 *
 * The one exception is RFC 8058 one-click: a mail client that sends
 * List-Unsubscribe=One-Click POSTs here directly, which is a deliberate act by
 * the reader through their client's own "unsubscribe" control. That is the same
 * intent as pressing the button, so it is honoured.
 */

export type UnsubscribeErrorCode =
  | "BAD_REQUEST"
  | "INVALID_TOKEN"
  | "SUBSCRIBE_DISABLED"
  | "UNAVAILABLE";

export type UnsubscribeResult =
  | { ok: true; status: 200 }
  | { ok: false; status: number; code: UnsubscribeErrorCode; message: { ar: string; en: string } };

const MESSAGES: Record<UnsubscribeErrorCode, { ar: string; en: string }> = {
  BAD_REQUEST: {
    ar: "الطلب غير مفهوم.",
    en: "The request could not be read.",
  },
  INVALID_TOKEN: {
    ar: "رابط الإلغاء غير صالح أو غير مكتمل. راسلنا على SafrBwai@gmail.com ونلغي الاشتراك يدوياً.",
    en: "This unsubscribe link is not valid. Write to SafrBwai@gmail.com and we will remove you by hand.",
  },
  SUBSCRIBE_DISABLED: {
    ar: "خدمة الاشتراك غير مفعّلة حالياً.",
    en: "Subscriptions are not enabled right now.",
  },
  UNAVAILABLE: {
    ar: "تعذّر إلغاء الاشتراك الآن. راسلنا على SafrBwai@gmail.com ونلغيه يدوياً.",
    en: "We could not unsubscribe you right now. Write to SafrBwai@gmail.com and we will do it by hand.",
  },
};

function fail(status: number, code: UnsubscribeErrorCode): UnsubscribeResult {
  return { ok: false, status, code, message: MESSAGES[code] };
}

/** Same 1 KiB cap as the signup route: a token is short, a body is not a file. */
export const UNSUBSCRIBE_MAX_BODY_BYTES = 1_024;

async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      size += value.byteLength;
      if (size > UNSUBSCRIBE_MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf8");
}

/**
 * Accepts the token from JSON `{token}`, from a urlencoded form field, or from
 * the `?t=` query string — a one-click mail client sends a urlencoded body with
 * no token at all, so the query string has to carry it there.
 */
function extractToken(request: Request, raw: string): string | null {
  const fromQuery = new URL(request.url).searchParams.get("t");
  if (fromQuery) return fromQuery;
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        const value = (parsed as Record<string, unknown>).token;
        if (typeof value === "string") return value;
      }
    } catch {
      return null;
    }
    return null;
  }
  const field = new URLSearchParams(trimmed).get("token");
  return field || null;
}

export async function handleUnsubscribe(
  request: Request,
  deps: {
    config?: SubscribeConfig | null;
    store?: SubscriberStore;
  } = {},
): Promise<UnsubscribeResult> {
  const config = deps.config === undefined ? getSubscribeConfig() : deps.config;
  if (!config) return fail(503, "SUBSCRIBE_DISABLED");

  const raw = await readBody(request);
  if (raw === null) return fail(413, "BAD_REQUEST");

  const token = extractToken(request, raw);
  if (!token) return fail(400, "INVALID_TOKEN");

  const email = verifyUnsubscribeToken(token, config.unsubscribeSecret);
  if (!email) return fail(400, "INVALID_TOKEN");

  const store = deps.store ?? new SupabaseSubscriberStore(config);
  try {
    await store.unsubscribe(email);
  } catch {
    // Never log the address: the point of this route is to stop holding it.
    console.error(JSON.stringify({ event: "magazine_unsubscribe_failed" }));
    return fail(502, "UNAVAILABLE");
  }
  return { ok: true, status: 200 };
}
