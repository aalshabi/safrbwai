import { getSubscribeConfig, isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { deliverLatestIssue, ResendMailer, SupabaseDeliveryStore } from "@/lib/magazine-subscribe/delivery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Vercel Cron invokes GET with Authorization: Bearer CRON_SECRET. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32 || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const config = getSubscribeConfig();
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.MAGAZINE_FROM_EMAIL?.trim();
  if (!isMagazineSubscribeEnabled() || !config || !apiKey || !from) {
    return Response.json({ skipped: "disabled" }, { headers: { "cache-control": "no-store" } });
  }
  try {
    const result = await deliverLatestIssue({ store: new SupabaseDeliveryStore(config),
      mailer: new ResendMailer(apiKey, `مجلة سافر بوعي <${from}>`), unsubscribeSecret: config.unsubscribeSecret });
    return Response.json(result, { headers: { "cache-control": "no-store" } });
  } catch {
    // No email addresses or secrets in logs or response.
    console.error(JSON.stringify({ event: "magazine_delivery_failed" }));
    return Response.json({ error: "delivery failed" }, { status: 502,
      headers: { "cache-control": "no-store" } });
  }
}
