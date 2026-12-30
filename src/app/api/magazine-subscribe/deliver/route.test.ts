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
});
