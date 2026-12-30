import { createInMemoryRateLimiter } from "@/lib/offer-pipeline/api/rate-limit";
import { getSubscribeConfig, isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { createSubscribeHandler } from "@/lib/magazine-subscribe/handler";
import { SupabaseSubscriberStore } from "@/lib/magazine-subscribe/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const config = isMagazineSubscribeEnabled() ? getSubscribeConfig() : null;

export const POST = createSubscribeHandler({
  store: config ? new SupabaseSubscriberStore(config) : null,
  rateLimiter: createInMemoryRateLimiter({ max: 5, windowMs: 10 * 60_000 }),
});
