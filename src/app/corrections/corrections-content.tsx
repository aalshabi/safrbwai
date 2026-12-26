"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/provider";
import type { PublishedCorrection } from "@/lib/corrections";

export function CorrectionsContent({ items }: { items: readonly PublishedCorrection[] }) {
  const { locale } = useLanguage();
  const ar = locale === "ar";
  return (
    <div className="container max-w-3xl py-12 md:py-20">
      <h1 className="font-display text-4xl font-extrabold">{ar ? "سجل التصحيحات" : "Corrections"}</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-muted-foreground">{ar ? "لا توجد تصحيحات منشورة بعد." : "No corrections have been published yet."}</p>
      ) : (
        <ol className="mt-8 space-y-6">
          {items.map((item) => (
            <li key={`${item.date}-${item.page}`} className="rounded-xl border border-border p-5">
              <time dateTime={item.date} className="text-sm text-muted-foreground">{item.date}</time>
              <p className="mt-2"><Link href={item.page} className="text-teal underline">{ar ? "الصفحة المصححة" : "Corrected page"}</Link></p>
              <p className="mt-3">{ar ? "الخطأ" : "Error"}: {item.error}</p>
              <p className="mt-2">{ar ? "التصحيح" : "Correction"}: {item.change}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
