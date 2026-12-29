"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type State = "idle" | "sending" | "done" | "failed";

/**
 * The button, not the page load, does the removing — see the comment in
 * unsubscribe-handler.ts for why. The reader has already clicked a link in a
 * mail; one more click is the smallest confirmation that proves a person did it.
 */
export function UnsubscribeConfirm({ token }: { token: string }) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState<string>("");

  async function submit() {
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/magazine-subscribe/unsubscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (response.ok) {
        setState("done");
        return;
      }
      const data = (await response.json().catch(() => null)) as
        | { message?: { ar?: string } }
        | null;
      setError(
        data?.message?.ar ??
          "تعذّر إلغاء الاشتراك الآن. راسلنا على SafrBwai@gmail.com ونلغيه يدوياً.",
      );
      setState("failed");
    } catch {
      setError("تعذّر الاتصال. راسلنا على SafrBwai@gmail.com ونلغي الاشتراك يدوياً.");
      setState("failed");
    }
  }

  if (state === "done") {
    return (
      <div className="space-y-4 rounded border border-border p-5" role="status" aria-live="polite">
        <p className="font-display text-lg font-bold">أُلغي اشتراكك.</p>
        <p className="text-muted-foreground">
          حُذف بريدك من القائمة، ولن تصلك رسائل بعد اليوم. ولو عدت يوماً، باب الاشتراك مفتوح.
        </p>
        <Link href="/magazine" className="text-teal underline underline-offset-4">
          صفحة المجلة
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button onClick={submit} disabled={state === "sending"}>
        {state === "sending" ? "جارٍ الإلغاء…" : "تأكيد إلغاء الاشتراك"}
      </Button>
      {state === "failed" && (
        <p className="text-sm text-red-600" role="status" aria-live="polite">
          {error}
        </p>
      )}
    </div>
  );
}
