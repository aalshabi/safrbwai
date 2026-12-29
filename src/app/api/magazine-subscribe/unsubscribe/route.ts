import { handleUnsubscribe } from "@/lib/magazine-subscribe/unsubscribe-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * No rate limiter here, on purpose. Leaving a list must never be the thing we
 * throttle: a reader who retries after a timeout and gets "too many requests"
 * reads it as us refusing to let them go. Forging is already prevented by the
 * signature, and a flood of valid tokens is a flood of real unsubscribes.
 */
export async function POST(request: Request): Promise<Response> {
  const result = await handleUnsubscribe(request);
  return Response.json(
    result.ok ? { ok: true } : { ok: false, code: result.code, message: result.message },
    { status: result.status },
  );
}
