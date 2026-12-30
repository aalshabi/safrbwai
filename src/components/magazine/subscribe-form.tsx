"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { useLanguage } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const COPY = {
  ar: {
    title: "استلم مجلة سافر بوعي على بريدك",
    subtitle:
      "عدد شهري يقرأه المسافر قبل أن يدفع، وأهم ما تغيّر في السفر حين يتغيّر. مجاناً، وفي كل رسالة رابط إلغاء بضغطة واحدة.",
    label: "البريد الإلكتروني",
    placeholder: "name@example.com",
    magazine: "المجلة الشهرية",
    news: "أهم أخبار السفر حين تتغيّر",
    consent: "أوافق على استقبال هذه الرسائل على بريدي.",
    privacy: "سياسة الخصوصية",
    submit: "اشترك",
    sending: "جارٍ الاشتراك…",
    failed: "تعذّر إتمام الاشتراك الآن. حاول مرة أخرى لاحقًا.",
  },
  en: {
    title: "Get the SafrBwai magazine by email",
    subtitle:
      "A monthly issue to read before you pay, and what actually changed in travel when it changes. Free, and every message carries a one-click unsubscribe link.",
    label: "Email address",
    placeholder: "name@example.com",
    magazine: "The monthly magazine",
    news: "Important travel news when it changes",
    consent: "I agree to receive these messages by email.",
    privacy: "Privacy Policy",
    submit: "Subscribe",
    sending: "Subscribing…",
    failed: "Signup could not be completed now. Try again later.",
  },
} as const;

type Status = { kind: "idle" | "sending" } | { kind: "done" | "error"; message: string };

export type SubscribeSource = "magazine" | "insights" | "guides" | "home" | "footer";

/**
 * Rendered only where the server reports the feature enabled
 * (see isMagazineSubscribeEnabled), so no dead form is ever shown.
 *
 * `compact` is the footer form: one row, no heading.
 */
export function MagazineSubscribeForm({
  source,
  compact = false,
  magazineOnly = false,
}: {
  source: SubscribeSource;
  compact?: boolean;
  magazineOnly?: boolean;
}) {
  const { locale } = useLanguage();
  const copy = COPY[locale];
  const id = useId();
  const [email, setEmail] = useState("");
  const [magazine, setMagazine] = useState(true);
  const [news, setNews] = useState(!magazineOnly);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/magazine-subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, magazine, news, consent, source, website }),
      });
      const body = (await response.json()) as {
        ok: boolean;
        message?: Record<string, string>;
        error?: { message: Record<string, string> };
      };
      if (body.ok) {
        setStatus({ kind: "done", message: body.message?.[locale] ?? "" });
        setEmail("");
      } else {
        setStatus({ kind: "error", message: body.error?.message?.[locale] ?? copy.failed });
      }
    } catch {
      setStatus({ kind: "error", message: copy.failed });
    }
  }

  const dir = locale === "ar" ? "rtl" : "ltr";
  const busy = status.kind === "sending";

  return (
    <section
      dir={dir}
      lang={locale}
      className={
        compact
          ? "space-y-3"
          : "rounded border border-border bg-card p-6 md:p-8 space-y-4"
      }
      aria-labelledby={`${id}-title`}
    >
      <h2
        id={`${id}-title`}
        className={
          compact
            ? "font-display text-sm font-bold text-foreground"
            : "font-display text-xl font-bold text-foreground md:text-2xl"
        }
      >
        {compact ? null : <Mail aria-hidden className="mb-2 h-6 w-6 text-teal" />}
        {copy.title}
      </h2>
      {compact ? null : <p className="text-sm text-muted-foreground">{magazineOnly ? (locale === "ar" ? "استقبل العدد الشهري على بريدك. الاشتراك مجاني ويمكن إلغاؤه من أي رسالة." : "Get the monthly issue by email. Free, with an unsubscribe link in every message.") : copy.subtitle}</p>}

      <form onSubmit={submit} className="space-y-3">
        <label htmlFor={`${id}-email`} className="block text-sm font-medium">
          {copy.label}
        </label>
        <Input
          id={`${id}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          maxLength={254}
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={copy.placeholder}
          disabled={busy}
        />

        {/* honeypot: hidden from people and from assistive tech, tempting to bots */}
        <div aria-hidden className="hidden">
          <label htmlFor={`${id}-website`}>Website</label>
          <input
            id={`${id}-website`}
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {compact || magazineOnly ? null : (
          <fieldset className="space-y-2">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={magazine}
                onChange={(e) => setMagazine(e.target.checked)}
                disabled={busy}
              />
              <span>{copy.magazine}</span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={news}
                onChange={(e) => setNews(e.target.checked)}
                disabled={busy}
              />
              <span>{copy.news}</span>
            </label>
          </fieldset>
        )}

        <label className="flex items-start gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="mt-1"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            disabled={busy}
            required
          />
          <span>
            {copy.consent}{" "}
            <Link href="/privacy" className="underline hover:text-teal">
              {copy.privacy}
            </Link>
          </span>
        </label>

        <Button type="submit" disabled={busy || !consent}>
          {busy ? copy.sending : copy.submit}
        </Button>
      </form>

      {status.kind === "done" || status.kind === "error" ? (
        <p
          role="status"
          aria-live="polite"
          className={status.kind === "done" ? "text-sm text-teal" : "text-sm text-destructive"}
        >
          {status.message}
        </p>
      ) : null}
    </section>
  );
}
