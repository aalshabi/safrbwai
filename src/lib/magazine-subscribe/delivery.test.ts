import { describe, expect, it, vi } from "vitest";
import { MAGAZINE_ISSUE, type MagazineIssue } from "@/lib/magazine";
import { deliverLatestIssue, deliveryMessage, MailError, ResendMailer,
  SupabaseDeliveryStore, type DeliveryStore, type Mailer } from "./delivery";

const published: MagazineIssue = {
  ...MAGAZINE_ISSUE, status: "published", publishedAt: "2027-01-01T00:00:00.000Z",
};
const secret = "s".repeat(40);

function fakeStore(emails: string[] = ["a@example.com"]): DeliveryStore & {
  claim: ReturnType<typeof vi.fn>; record: ReturnType<typeof vi.fn>;
} {
  return {
    claim: vi.fn(async () => emails.map((email) => ({ email }))),
    record: vi.fn(async () => {}),
  };
}

describe("magazine delivery", () => {
  it("does not claim or send a draft or future issue", async () => {
    const store = fakeStore();
    const mailer: Mailer = { send: vi.fn() };
    const input = { store, mailer, unsubscribeSecret: secret, now: new Date("2026-12-31") };
    expect((await deliverLatestIssue({ ...input, issues: [MAGAZINE_ISSUE] })).claimed).toBe(0);
    expect((await deliverLatestIssue({ ...input, issues: [published] })).claimed).toBe(0);
    expect(store.claim).not.toHaveBeenCalled();
    expect(mailer.send).not.toHaveBeenCalled();
  });

  it("sends the newest published issue with a visible link, PDF, signed unsubscribe and one-click headers", async () => {
    const store = fakeStore();
    const mailer: Mailer = { send: vi.fn(async () => ({ id: "provider-1" })) };
    const result = await deliverLatestIssue({ store, mailer, unsubscribeSecret: secret,
      issues: [MAGAZINE_ISSUE, published], now: new Date("2027-01-02") });
    expect(result).toEqual({ issue: published.slug, claimed: 1, sent: 1, retryable: 0, uncertain: 0 });
    expect(store.claim).toHaveBeenCalledWith(published, 50);
    expect(store.record).toHaveBeenCalledWith(published, "a@example.com", "sent", "provider-1");
    const sent = vi.mocked(mailer.send).mock.calls[0][0];
    expect(sent.html).toContain(`/magazine/${published.slug}`);
    expect(sent.html).toContain(`/magazine/${published.slug}/pdf`);
    expect(sent.text).toContain("/unsubscribe?t=");
    expect(sent.headers["List-Unsubscribe"]).toContain("/api/magazine-subscribe/unsubscribe?t=");
    expect(sent.headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(sent.idempotencyKey).not.toContain("a@example.com");
  });

  it("retries only a definite rate limit; unknown send outcomes require reconciliation", async () => {
    const store = fakeStore(["rate@example.com", "unknown@example.com"]);
    const mailer: Mailer = { send: vi.fn(async ({ to }) => {
      if (to === "rate@example.com") throw new MailError(429);
      throw new Error("connection lost after send");
    }) };
    const result = await deliverLatestIssue({ store, mailer, unsubscribeSecret: secret,
      issues: [published], now: new Date("2027-01-02") });
    expect(result).toMatchObject({ claimed: 2, sent: 0, retryable: 1, uncertain: 1 });
    expect(store.record).toHaveBeenCalledWith(published, "rate@example.com", "retryable");
    expect(store.record).toHaveBeenCalledWith(published, "unknown@example.com", "uncertain");
  });

  it("escapes issue titles in HTML", () => {
    const message = deliveryMessage({ ...published, title: '<img src="x">' }, "a@example.com", secret);
    expect(message.html).toContain("&lt;img src=&quot;x&quot;&gt;");
    expect(message.html).not.toContain('<img src="x">');
  });
});

describe("delivery providers", () => {
  const config = { url: "https://proj.supabase.co", serviceKey: "server-secret", table: "magazine_subscribers",
    unsubscribeSecret: secret };

  it("claims through a server-only RPC and records a send without echoing secrets", async () => {
    const fetchImpl = vi.fn(async (_url: string, init: RequestInit) =>
      new Response(init.method === "POST" ? '[{"email":"a@example.com"}]' : '[{"email":"a@example.com"}]',
        { status: 200 }));
    const store = new SupabaseDeliveryStore(config, fetchImpl as typeof fetch);
    expect(await store.claim(published, 50)).toEqual([{ email: "a@example.com" }]);
    expect(fetchImpl.mock.calls[0][0]).toBe("https://proj.supabase.co/rest/v1/rpc/claim_magazine_deliveries");
    expect(fetchImpl.mock.calls[0][1].headers).toMatchObject({ apikey: "server-secret" });
    await store.record(published, "a@example.com", "sent", "provider-1");
    expect(fetchImpl.mock.calls[1][0]).toContain("status=eq.sending");
    expect(JSON.parse(fetchImpl.mock.calls[1][1].body as string)).toMatchObject({ status: "sent" });
  });

  it("sends through Resend with stable idempotency and no address in the key", async () => {
    const fetchImpl = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ id: "provider-1" }));
    const mailer = new ResendMailer("api-key", "مجلة سافر بوعي <magazine@updates.safrbwai.com>", fetchImpl as typeof fetch);
    const message = deliveryMessage(published, "a@example.com", secret);
    expect(await mailer.send(message)).toEqual({ id: "provider-1" });
    const request = fetchImpl.mock.calls[0];
    expect(request[0]).toBe("https://api.resend.com/emails");
    expect(new Headers(request[1].headers).get("Idempotency-Key")).toBe(message.idempotencyKey);
  });
});
