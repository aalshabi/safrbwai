import type { SubscribeConfig } from "./config";

/** What the reader asked to receive. The current form accepts magazine only. */
export type Interests = { magazine: boolean; news: boolean };

export interface SubscriberStore {
  /** Adds or updates the subscriber; throws when the store does not confirm it. */
  subscribe(email: string, interests: Interests, consentedAt: Date, source: string): Promise<void>;
  /**
   * Removes the subscriber. Deletes the row rather than flagging it: the
   * privacy policy says the address is removed from the list, and a row kept
   * under an `unsubscribed` flag is still the address, still stored.
   * Succeeds when the address was not on the list — leaving twice is not an
   * error, and telling the caller which addresses exist would leak the list.
   */
  unsubscribe(email: string): Promise<void>;
}

/**
 * Writes to a Supabase table over PostgREST, with the service-role key held on
 * the server. No Supabase client library here on purpose: one fetch call is
 * easier to reason about and to test than a client that also manages auth
 * cookies, and it matches how the Wati store is written.
 *
 * Requires a table with a UNIQUE constraint on `email` so re-subscribing
 * updates the existing row instead of duplicating it:
 *
 *   create table public.magazine_subscribers (
 *     email          text primary key,
 *     wants_magazine boolean not null default true,
 *     wants_news     boolean not null default false,
 *     consented_at   timestamptz not null,
 *     source         text not null,
 *     updated_at     timestamptz not null default now()
 *   );
 *   alter table public.magazine_subscribers enable row level security;
 *   -- no policy: only the service-role key (server) may read or write.
 *
 * Stored per subscriber: the address, what they asked for, when they consented
 * and which page they used. No name, no IP, no browser or page analytics.
 */
export class SupabaseSubscriberStore implements SubscriberStore {
  constructor(
    private readonly config: SubscribeConfig,
    private readonly fetchImpl: typeof fetch = fetch,
    private readonly timeoutMs = 8_000,
  ) {}

  async subscribe(
    email: string,
    interests: Interests,
    consentedAt: Date,
    source: string,
  ): Promise<void> {
    const response = await this.fetchImpl(
      `${this.config.url}/rest/v1/${this.config.table}?on_conflict=email`,
      {
        method: "POST",
        headers: {
          apikey: this.config.serviceKey,
          authorization: `Bearer ${this.config.serviceKey}`,
          "content-type": "application/json",
          // merge-duplicates = upsert; minimal = do not echo the row back
          prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify({
          email,
          wants_magazine: interests.magazine,
          wants_news: interests.news,
          consented_at: consentedAt.toISOString(),
          source,
          updated_at: consentedAt.toISOString(),
        }),
        signal: AbortSignal.timeout(this.timeoutMs),
      },
    );
    if (!response.ok) {
      // The address must not reach the logs, so only the status travels.
      throw new Error(`Supabase upsert failed with status ${response.status}`);
    }
  }

  async unsubscribe(email: string): Promise<void> {
    const response = await this.fetchImpl(
      `${this.config.url}/rest/v1/${this.config.table}?email=eq.${encodeURIComponent(email)}`,
      {
        method: "DELETE",
        headers: {
          apikey: this.config.serviceKey,
          authorization: `Bearer ${this.config.serviceKey}`,
          prefer: "return=minimal",
        },
        signal: AbortSignal.timeout(this.timeoutMs),
      },
    );
    if (!response.ok) {
      throw new Error(`Supabase delete failed with status ${response.status}`);
    }
  }
}
