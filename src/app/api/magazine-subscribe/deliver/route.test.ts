import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

afterEach(() => vi.unstubAllEnvs());

describe("magazine delivery gate", () => {
  it("does not allow public requests or a short cron secret", async () => {
    vi.stubEnv("CRON_SECRET", "short");
    expect((await GET(new Request("https://safrbwai.com/api/magazine-subscribe/deliver"))).status).toBe(401);
    vi.stubEnv("CRON_SECRET", "c".repeat(40));
    expect((await GET(new Request("https://safrbwai.com/api/magazine-subscribe/deliver"))).status).toBe(401);
  });

  it("skips even an authorized run while delivery is disabled", async () => {
    vi.stubEnv("CRON_SECRET", "c".repeat(40));
    vi.stubEnv("MAGAZINE_DELIVERY_ENABLED", "false");
    const response = await GET(new Request("https://safrbwai.com/api/magazine-subscribe/deliver", {
      headers: { authorization: `Bearer ${"c".repeat(40)}` },
    }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ skipped: "disabled" });
  });

  it("does not tie delivery configuration to the signup switch", async () => {
    const { isMagazineDeliveryEnabled } = await import("@/lib/magazine-subscribe/config");
    const env = {
      MAGAZINE_SUBSCRIBE_ENABLED: "false", MAGAZINE_DELIVERY_ENABLED: "true",
      NEXT_PUBLIC_SUPABASE_URL: "https://proj.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "server-key",
      MAGAZINE_UNSUBSCRIBE_SECRET: "s".repeat(40), RESEND_API_KEY: "mail-key",
      MAGAZINE_FROM_EMAIL: "magazine@updates.safrbwai.com", CRON_SECRET: "c".repeat(40),
    };
    expect(isMagazineDeliveryEnabled(env)).toBe(true);
  });
});
