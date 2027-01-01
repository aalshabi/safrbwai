/**
 * Magazine subscriptions are OFF unless both storage and delivery are ready.
 * Server-only: the service-role key never reaches the browser.
 *
 * Before switching MAGAZINE_SUBSCRIBE_ENABLED on, the privacy policy must
 * describe what is collected, why, where it is stored and how to unsubscribe.
 * A signup form with no matching privacy section is a product defect, not a
 * copy gap — see ops/magazine-subscribe/PRIVACY-DRAFT.md.
 *
 * This path has nothing to do with the Wati/WhatsApp newsletter in
 * src/lib/newsletter: that one stores phone numbers on a third-party WhatsApp
 * platform and stays disabled.
 */
export type SubscribeConfig = {
  /** Supabase project REST base, e.g. https://xxxx.supabase.co */
  url: string;
  /** Service-role key. Server-only — never NEXT_PUBLIC_. */
  serviceKey: string;
  table: string;
  /**
   * Signs unsubscribe links. Required, deliberately: without it there is no way
   * to leave the list, and a list you cannot leave should not be collecting
   * addresses in the first place. Rotating it invalidates every link already
   * mailed, so rotate it only if it leaks.
   */
  unsubscribeSecret: string;
};

export const DEFAULT_TABLE = "magazine_subscribers";

export function getSubscribeConfig(
  env: Record<string, string | undefined> = process.env,
): SubscribeConfig | null {
  // Keep unsubscribe usable even when new signups and deliveries are paused.
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const unsubscribeSecret = env.MAGAZINE_UNSUBSCRIBE_SECRET?.trim();
  if (!url?.startsWith("https://") || !serviceKey) return null;
  // A short secret is worse than none: it reads as protection without being it.
  if (!unsubscribeSecret || unsubscribeSecret.length < 32) return null;
  return {
    url,
    serviceKey,
    table: env.MAGAZINE_SUBSCRIBE_TABLE?.trim() || DEFAULT_TABLE,
    unsubscribeSecret,
  };
}

export function isMagazineSubscribeEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.MAGAZINE_SUBSCRIBE_ENABLED === "true" && isMagazineDeliveryEnabled(env);
}

/** Pausing signups must not stop delivery to readers who already consented. */
export function isMagazineDeliveryEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.MAGAZINE_DELIVERY_ENABLED === "true" &&
    Boolean(env.RESEND_API_KEY?.trim()) &&
    Boolean(env.MAGAZINE_FROM_EMAIL && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(env.MAGAZINE_FROM_EMAIL)) &&
    Boolean(env.CRON_SECRET && env.CRON_SECRET.length >= 32) &&
    getSubscribeConfig(env) !== null;
}
