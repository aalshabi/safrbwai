import { createHash } from "node:crypto";
import type { MagazineIssue } from "@/lib/magazine";
import { publishedMagazineIssues } from "@/lib/magazine";
import { SITE_URL } from "@/lib/site-url";
import type { SubscribeConfig } from "./config";
import { createUnsubscribeToken } from "./token";

const BATCH_SIZE = 50;
type DeliveryStatus = "sent" | "retryable" | "uncertain";
export type DeliveryRecord = { email: string };

export interface DeliveryStore {
  claim(issue: MagazineIssue, limit: number): Promise<DeliveryRecord[]>;
  record(issue: MagazineIssue, email: string, status: DeliveryStatus, messageId?: string): Promise<void>;
}

export interface Mailer {
  send(input: {
    to: string;
    subject: string;
    html: string;
    text: string;
    headers: Record<string, string>;
    idempotencyKey: string;
  }): Promise<{ id: string }>;
}

async function rest(config: SubscribeConfig, path: string, init: RequestInit, fetchImpl: typeof fetch) {
  const response = await fetchImpl(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: config.serviceKey,
      authorization: `Bearer ${config.serviceKey}`,
      "content-type": "application/json",
      ...init.headers,
    },
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`delivery store status ${response.status}`);
  return response;
}

export class SupabaseDeliveryStore implements DeliveryStore {
  constructor(private readonly config: SubscribeConfig, private readonly fetchImpl: typeof fetch = fetch) {}

  async claim(issue: MagazineIssue, limit: number): Promise<DeliveryRecord[]> {
    const response = await rest(this.config, "rpc/claim_magazine_deliveries", {
      method: "POST",
      body: JSON.stringify({ p_issue_slug: issue.slug, p_published_at: issue.publishedAt, p_limit: limit }),
    }, this.fetchImpl);
    const rows: unknown = await response.json();
    if (!Array.isArray(rows) || !rows.every((row) => typeof row?.email === "string")) {
      throw new Error("invalid delivery claim response");
    }
    return rows as DeliveryRecord[];
  }

  async record(issue: MagazineIssue, email: string, status: DeliveryStatus, messageId?: string): Promise<void> {
    const filters = new URLSearchParams({
      issue_slug: `eq.${issue.slug}`, email: `eq.${email}`, status: "eq.sending",
    });
    const response = await rest(this.config, `magazine_deliveries?${filters}`, {
      method: "PATCH",
      headers: { prefer: "return=representation" },
      body: JSON.stringify({ status, sent_at: status === "sent" ? new Date().toISOString() : null,
        provider_message_id: messageId ?? null }),
    }, this.fetchImpl);
    const rows: unknown = await response.json();
    // An unsubscribe may have deleted the row during the send. Do not recreate it.
    if (!Array.isArray(rows) || rows.length > 1) throw new Error("invalid delivery update response");
  }
}

export class ResendMailer implements Mailer {
  constructor(private readonly apiKey: string, private readonly from: string,
    private readonly fetchImpl: typeof fetch = fetch) {}
  async send(input: Parameters<Mailer["send"]>[0]): Promise<{ id: string }> {
    const response = await this.fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${this.apiKey}`,
        "content-type": "application/json",
        "Idempotency-Key": input.idempotencyKey,
      },
      body: JSON.stringify({ from: this.from, to: [input.to], subject: input.subject,
        html: input.html, text: input.text, headers: input.headers }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new MailError(response.status);
    const result: unknown = await response.json();
    if (!result || typeof result !== "object" || !("id" in result) || typeof result.id !== "string") {
      throw new Error("invalid mail response");
    }
    return { id: result.id };
  }
}

export class MailError extends Error {
  constructor(readonly status: number) { super(`mail provider status ${status}`); }
}

export function deliveryMessage(issue: MagazineIssue, email: string, unsubscribeSecret: string) {
  const token = createUnsubscribeToken(email, unsubscribeSecret);
  const issueUrl = `${SITE_URL}/magazine/${issue.slug}`;
  const pdfUrl = `${issueUrl}/pdf`;
  const unsubscribeUrl = `${SITE_URL}/unsubscribe?t=${encodeURIComponent(token)}`;
  const oneClickUrl = `${SITE_URL}/api/magazine-subscribe/unsubscribe?t=${encodeURIComponent(token)}`;
  const title = issue.title.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]!);
  return {
    to: email,
    subject: `العدد ${issue.number} من مجلة سافر بوعي`,
    html: `<div dir="rtl" lang="ar"><h1>${title}</h1><p>صدر عدد جديد من مجلة سافر بوعي.</p><p><a href="${issueUrl}">اقرأ العدد</a> · <a href="${pdfUrl}">حمّل PDF</a></p><p><a href="${unsubscribeUrl}">إلغاء الاشتراك</a></p></div>`,
    text: `${issue.title}\nصدر عدد جديد من مجلة سافر بوعي.\nاقرأ العدد: ${issueUrl}\nحمّل PDF: ${pdfUrl}\nإلغاء الاشتراك: ${unsubscribeUrl}`,
    headers: {
      "List-Unsubscribe": `<${oneClickUrl}>, <mailto:safrbwai@gmail.com>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
    idempotencyKey: `magazine-${issue.slug}-${createHash("sha256").update(email.toLowerCase()).digest("hex")}`,
  };
}

export async function deliverLatestIssue(input: {
  store: DeliveryStore; mailer: Mailer; unsubscribeSecret: string;
  issues?: MagazineIssue[]; now?: Date;
}) {
  const now = input.now ?? new Date();
  const issue = [...(input.issues ?? publishedMagazineIssues())]
    .filter((candidate) => candidate.status === "published" && candidate.publishedAt &&
      Date.parse(candidate.publishedAt) <= now.getTime())
    .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!))[0];
  if (!issue) return { issue: null, claimed: 0, sent: 0, retryable: 0, uncertain: 0 };

  const recipients = await input.store.claim(issue, BATCH_SIZE);
  let sent = 0, retryable = 0, uncertain = 0;
  // Parallelize a bounded batch; claims not completed remain "sending" and
  // require reconciliation, rather than risking a duplicate email on retry.
  for (let offset = 0; offset < recipients.length; offset += 5) {
    await Promise.all(recipients.slice(offset, offset + 5).map(async ({ email }) => {
      try {
        const result = await input.mailer.send(deliveryMessage(issue, email, input.unsubscribeSecret));
        await input.store.record(issue, email, "sent", result.id);
        sent++;
      } catch (error) {
        // Only a definite rate-limit response is known not to have sent.
        const status = error instanceof MailError && error.status === 429 ? "retryable" : "uncertain";
        try { await input.store.record(issue, email, status); }
        catch { /* leave 'sending' for manual reconciliation */ }
        if (status === "retryable") retryable++; else uncertain++;
      }
    }));
  }
  return { issue: issue.slug, claimed: recipients.length, sent, retryable, uncertain };
}
