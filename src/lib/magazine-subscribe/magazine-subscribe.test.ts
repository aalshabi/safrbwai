import { describe, expect, it, vi } from "vitest";

const SECRET = "x".repeat(40);
import { createUnsubscribeToken, verifyUnsubscribeToken } from "./token";
import { handleUnsubscribe, UNSUBSCRIBE_MAX_BODY_BYTES } from "./unsubscribe-handler";
import { createInMemoryRateLimiter } from "@/lib/offer-pipeline/api/rate-limit";
import { normalizeEmail } from "./email";
import { getSubscribeConfig, isMagazineDeliveryEnabled, isMagazineSubscribeEnabled } from "./config";
import { createSubscribeHandler } from "./handler";
import { SupabaseSubscriberStore } from "./store";
import type { Interests, SubscriberStore } from "./store";

const limiter = () => createInMemoryRateLimiter({ max: 5, windowMs: 60_000 });

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://safrbwai.com/api/magazine-subscribe", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

class FakeStore implements SubscriberStore {
  removed: string[] = [];
  failUnsubscribe = false;
  async unsubscribe(email: string): Promise<void> {
    if (this.failUnsubscribe) throw new Error("boom");
    this.removed.push(email);
  }

  calls: { email: string; interests: Interests; source: string }[] = [];
  constructor(private readonly fail = false) {}
  async subscribe(email: string, interests: Interests, _at: Date, source: string) {
    if (this.fail) throw new Error("down");
    this.calls.push({ email, interests, source });
  }
}

describe("normalizeEmail", () => {
  it("accepts ordinary addresses and lowercases only the domain", () => {
    expect(normalizeEmail(" Abdullah@Example.COM ")).toBe("Abdullah@example.com");
    expect(normalizeEmail("a.b+tag@mail.co.uk")).toBe("a.b+tag@mail.co.uk");
  });

  it("converts Arabic-Indic digits, which an Arabic keyboard produces", () => {
    expect(normalizeEmail("user٢٠٢٧@example.com")).toBe("user2027@example.com");
  });

  it("rejects what cannot be an address", () => {
    for (const bad of [
      "", "   ", "no-at-sign", "@example.com", "user@", "user@@example.com",
      "user@example", "user@-bad.com", "user name@example.com",
      ".user@example.com", "user.@example.com", "u..s@example.com",
      `${"a".repeat(65)}@example.com`,
      `${"a".repeat(250)}@example.com`,
    ]) {
      expect(normalizeEmail(bad), bad).toBeNull();
    }
  });
});

describe("config", () => {
  const full = {
    MAGAZINE_SUBSCRIBE_ENABLED: "true",
    NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "service-key",
    MAGAZINE_UNSUBSCRIBE_SECRET: SECRET,
    MAGAZINE_DELIVERY_ENABLED: "true",
    RESEND_API_KEY: "mail-key",
    MAGAZINE_FROM_EMAIL: "magazine@updates.safrbwai.com",
    CRON_SECRET: "c".repeat(40),
  };

  it("is off unless explicitly enabled AND configured", () => {
    expect(isMagazineSubscribeEnabled({})).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, MAGAZINE_SUBSCRIBE_ENABLED: "yes" })).toBe(false);
    expect(isMagazineDeliveryEnabled({ ...full, MAGAZINE_SUBSCRIBE_ENABLED: "false" })).toBe(true);
    expect(isMagazineSubscribeEnabled({ ...full, MAGAZINE_DELIVERY_ENABLED: "false" })).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, RESEND_API_KEY: "" })).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, MAGAZINE_FROM_EMAIL: "" })).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, SUPABASE_SERVICE_ROLE_KEY: "" })).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, NEXT_PUBLIC_SUPABASE_URL: "http://proj.supabase.co" })).toBe(false);
    // Collecting addresses with no way to leave is the failure this guards.
    expect(isMagazineSubscribeEnabled({ ...full, MAGAZINE_UNSUBSCRIBE_SECRET: "" })).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, MAGAZINE_UNSUBSCRIBE_SECRET: "short" })).toBe(false);
    expect(isMagazineSubscribeEnabled(full)).toBe(true);
    expect(getSubscribeConfig({ ...full, MAGAZINE_SUBSCRIBE_ENABLED: "false" })).not.toBeNull();
  });

  it("defaults the table and trims a trailing slash off the url", () => {
    const config = getSubscribeConfig({ ...full, NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co/" });
    expect(config).toEqual({
      url: "https://proj.supabase.co",
      serviceKey: "service-key",
      table: "magazine_subscribers", unsubscribeSecret: SECRET,
    });
  });
});

describe("subscribe handler", () => {
  it("stores a valid signup and reports success", async () => {
    const store = new FakeStore();
    const handle = createSubscribeHandler({ store, rateLimiter: limiter() });
    const response = await handle(
      post({ email: "A@Example.com", magazine: true, news: false, consent: true, source: "home", website: "" }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true });
    expect(store.calls).toEqual([
      { email: "A@example.com", interests: { magazine: true, news: false }, source: "home" },
    ]);
  });

  it("refuses without explicit consent", async () => {
    const store = new FakeStore();
    const handle = createSubscribeHandler({ store, rateLimiter: limiter() });
    const response = await handle(post({ email: "a@example.com", consent: false }));
    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("CONSENT_REQUIRED");
    expect(store.calls).toHaveLength(0);
  });

  it("refuses an invalid address", async () => {
    const store = new FakeStore();
    const handle = createSubscribeHandler({ store, rateLimiter: limiter() });
    const response = await handle(post({ email: "nope", consent: true }));
    expect((await response.json()).error.code).toBe("INVALID_EMAIL");
    expect(store.calls).toHaveLength(0);
  });

  it("refuses when neither the magazine nor the news is wanted", async () => {
    const store = new FakeStore();
    const handle = createSubscribeHandler({ store, rateLimiter: limiter() });
    const response = await handle(
      post({ email: "a@example.com", magazine: false, news: false, consent: true }),
    );
    expect((await response.json()).error.code).toBe("NOTHING_SELECTED");
    expect(store.calls).toHaveLength(0);
  });

  it("does not collect news-only consent when news delivery is absent", async () => {
    const store = new FakeStore();
    const handle = createSubscribeHandler({ store, rateLimiter: limiter() });
    expect((await handle(post({ email: "a@example.com", magazine: false, news: true, consent: true }))).status).toBe(400);
    expect(store.calls).toHaveLength(0);
  });

  it("answers a filled honeypot as success but stores nothing", async () => {
    const store = new FakeStore();
    const handle = createSubscribeHandler({ store, rateLimiter: limiter() });
    const response = await handle(
      post({ email: "a@example.com", consent: true, website: "http://spam.example" }),
    );
    expect(response.status).toBe(200);
    expect((await response.json()).ok).toBe(true);
    expect(store.calls).toHaveLength(0);
  });

  it("rejects unknown fields and oversized bodies", async () => {
    const handle = createSubscribeHandler({ store: new FakeStore(), rateLimiter: limiter() });
    expect((await handle(post({ email: "a@example.com", consent: true, admin: true }))).status).toBe(400);
    const big = { email: "a@example.com", consent: true, source: "x".repeat(2000) };
    expect((await handle(post(big))).status).toBe(400);
  });

  it("is 503 while the feature is disabled", async () => {
    const handle = createSubscribeHandler({ store: null, rateLimiter: limiter() });
    const response = await handle(post({ email: "a@example.com", consent: true }));
    expect(response.status).toBe(503);
    expect((await response.json()).error.code).toBe("SUBSCRIBE_DISABLED");
  });

  it("rate limits after the window's allowance", async () => {
    const handle = createSubscribeHandler({
      store: new FakeStore(),
      rateLimiter: createInMemoryRateLimiter({ max: 2, windowMs: 60_000 }),
    });
    const body = { email: "a@example.com", consent: true };
    await handle(post(body));
    await handle(post(body));
    const third = await handle(post(body));
    expect(third.status).toBe(429);
    expect(third.headers.get("retry-after")).toBeTruthy();
  });

  it("does not put the address in the logs when the store fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const handle = createSubscribeHandler({ store: new FakeStore(true), rateLimiter: limiter() });
    const response = await handle(post({ email: "secret@example.com", consent: true }));
    expect(response.status).toBe(502);
    const logged = error.mock.calls.flat().join(" ");
    expect(logged).not.toContain("secret@example.com");
    error.mockRestore();
  });
});

describe("SupabaseSubscriberStore", () => {
  const config = { url: "https://proj.supabase.co", serviceKey: "k", table: "magazine_subscribers", unsubscribeSecret: SECRET };

  it("upserts with the service key and never exposes it in the body", async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 201 }));
    const store = new SupabaseSubscriberStore(config, fetchImpl as unknown as typeof fetch);
    await store.subscribe("a@example.com", { magazine: true, news: true }, new Date("2027-01-01T00:00:00Z"), "home");

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://proj.supabase.co/rest/v1/magazine_subscribers?on_conflict=email");
    expect((init.headers as Record<string, string>).prefer).toContain("merge-duplicates");
    expect(JSON.parse(init.body as string)).toEqual({
      email: "a@example.com",
      wants_magazine: true,
      wants_news: true,
      consented_at: "2027-01-01T00:00:00.000Z",
      source: "home",
      updated_at: "2027-01-01T00:00:00.000Z",
    });
  });

  it("throws with only the status when the store refuses", async () => {
    const fetchImpl = vi.fn(async () => new Response("denied", { status: 401 }));
    const store = new SupabaseSubscriberStore(config, fetchImpl as unknown as typeof fetch);
    await expect(
      store.subscribe("a@example.com", { magazine: true, news: true }, new Date(), "home"),
    ).rejects.toThrow("status 401");
  });
});

describe("unsubscribe token", () => {
  const secret = "s".repeat(40);

  it("round-trips the address it was issued for", () => {
    const token = createUnsubscribeToken("Reader@Example.com", secret);
    expect(verifyUnsubscribeToken(token, secret)).toBe("Reader@Example.com");
  });

  it("does not expire", () => {
    // No timestamp in the token at all: people unsubscribe from old mail.
    const token = createUnsubscribeToken("old@example.com", secret);
    expect(token).not.toMatch(/\d{10}/);
    expect(verifyUnsubscribeToken(token, secret)).toBe("old@example.com");
  });

  it("rejects a token signed with another secret", () => {
    const token = createUnsubscribeToken("a@example.com", secret);
    expect(verifyUnsubscribeToken(token, "t".repeat(40))).toBeNull();
  });

  it("rejects a swapped address, so one link cannot remove another reader", () => {
    const mine = createUnsubscribeToken("mine@example.com", secret);
    const signature = mine.split(".")[1];
    const forged = `${Buffer.from("victim@example.com").toString("base64url")}.${signature}`;
    expect(verifyUnsubscribeToken(forged, secret)).toBeNull();
  });

  it("rejects malformed tokens without throwing", () => {
    for (const bad of ["", ".", "a", "a.b.c", "!!!.???", `${"a".repeat(2000)}.b`]) {
      expect(verifyUnsubscribeToken(bad, secret), bad).toBeNull();
    }
  });
});

describe("unsubscribe handler", () => {
  const config = {
    url: "https://proj.supabase.co",
    serviceKey: "service-key",
    table: "magazine_subscribers",
    unsubscribeSecret: "u".repeat(40),
  };
  const post = (body: string, url = "https://x/api/magazine-subscribe/unsubscribe") =>
    new Request(url, { method: "POST", body });

  it("removes the address a valid token names", async () => {
    const store = new FakeStore();
    const token = createUnsubscribeToken("leave@example.com", config.unsubscribeSecret);
    const result = await handleUnsubscribe(post(JSON.stringify({ token })), { config, store });
    expect(result.ok).toBe(true);
    expect(store.removed).toEqual(["leave@example.com"]);
  });

  it("accepts the token from the query string, for RFC 8058 one-click", async () => {
    const store = new FakeStore();
    const token = createUnsubscribeToken("oneclick@example.com", config.unsubscribeSecret);
    const result = await handleUnsubscribe(
      post("List-Unsubscribe=One-Click", `https://x/api/magazine-subscribe/unsubscribe?t=${token}`),
      { config, store },
    );
    expect(result.ok).toBe(true);
    expect(store.removed).toEqual(["oneclick@example.com"]);
  });

  it("accepts a urlencoded form field", async () => {
    const store = new FakeStore();
    const token = createUnsubscribeToken("form@example.com", config.unsubscribeSecret);
    const result = await handleUnsubscribe(post(`token=${encodeURIComponent(token)}`), {
      config,
      store,
    });
    expect(result.ok).toBe(true);
    expect(store.removed).toEqual(["form@example.com"]);
  });

  it("refuses a forged token and removes nothing", async () => {
    const store = new FakeStore();
    const token = createUnsubscribeToken("x@example.com", "other-secret-".repeat(4));
    const result = await handleUnsubscribe(post(JSON.stringify({ token })), { config, store });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("INVALID_TOKEN");
    expect(store.removed).toEqual([]);
  });

  it("returns 503 when subscriptions are disabled", async () => {
    const result = await handleUnsubscribe(post("{}"), { config: null });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(503);
  });

  it("rejects an oversized body", async () => {
    const result = await handleUnsubscribe(post("x".repeat(UNSUBSCRIBE_MAX_BODY_BYTES + 1)), {
      config,
      store: new FakeStore(),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(413);
  });

  it("never writes the address to the logs when the store fails", async () => {
    const store = new FakeStore();
    store.failUnsubscribe = true;
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const token = createUnsubscribeToken("secret@example.com", config.unsubscribeSecret);
    const result = await handleUnsubscribe(post(JSON.stringify({ token })), { config, store });
    expect(result.ok).toBe(false);
    for (const call of spy.mock.calls) {
      expect(JSON.stringify(call)).not.toContain("secret@example.com");
    }
    spy.mockRestore();
  });
});

describe("store.unsubscribe", () => {
  it("deletes the row rather than flagging it", async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 204 }));
    const store = new SupabaseSubscriberStore(
      {
        url: "https://proj.supabase.co",
        serviceKey: "key",
        table: "magazine_subscribers",
        unsubscribeSecret: "z".repeat(40),
      },
      fetchImpl as unknown as typeof fetch,
    );
    await store.unsubscribe("gone@example.com");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(
      "https://proj.supabase.co/rest/v1/magazine_subscribers?email=eq.gone%40example.com",
    );
    expect(init.method).toBe("DELETE");
  });
});
