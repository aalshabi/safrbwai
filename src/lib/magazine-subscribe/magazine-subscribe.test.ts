import { describe, expect, it, vi } from "vitest";
import { createInMemoryRateLimiter } from "@/lib/offer-pipeline/api/rate-limit";
import { normalizeEmail } from "./email";
import { getSubscribeConfig, isMagazineSubscribeEnabled } from "./config";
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
  };

  it("is off unless explicitly enabled AND configured", () => {
    expect(isMagazineSubscribeEnabled({})).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, MAGAZINE_SUBSCRIBE_ENABLED: "yes" })).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, SUPABASE_SERVICE_ROLE_KEY: "" })).toBe(false);
    expect(isMagazineSubscribeEnabled({ ...full, NEXT_PUBLIC_SUPABASE_URL: "http://proj.supabase.co" })).toBe(false);
    expect(isMagazineSubscribeEnabled(full)).toBe(true);
  });

  it("defaults the table and trims a trailing slash off the url", () => {
    const config = getSubscribeConfig({ ...full, NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co/" });
    expect(config).toEqual({
      url: "https://proj.supabase.co",
      serviceKey: "service-key",
      table: "magazine_subscribers",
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
  const config = { url: "https://proj.supabase.co", serviceKey: "k", table: "magazine_subscribers" };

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
