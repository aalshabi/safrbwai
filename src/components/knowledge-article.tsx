"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CalendarCheck, CircleHelp } from "lucide-react";
import { useLanguage } from "@/lib/i18n/provider";
import { PageHeader } from "@/components/shared/page-header";
import type { KnowledgeArticle } from "@/lib/knowledge-articles";

const UI = {
  ar: {
    answerLabel: "الخلاصة",
    updatedLabel: "آخر مراجعة",
    backLabel: "كل المعرفة",
    toolTitle: "عندك عرض سفر مكتوب؟",
    toolBody: "الصق نصه في أداة المراجعة، وتفحّص بنوده قبل أن تحجز.",
    toolCta: "افتح أداة مراجعة العرض",
    disclaimer:
      "هذه الصفحة مبادئ عامة للمراجعة قبل الحجز، وليست ضماناً لصحة أي عرض أو بائع. تحقّق دائماً من شروط حجزك نفسه.",
    sourcesLabel: "المصادر",
  },
  en: {
    answerLabel: "In short",
    updatedLabel: "Last reviewed",
    backLabel: "All knowledge",
    toolTitle: "Have a written travel offer?",
    toolBody: "Paste its text into the review tool and check its terms before you book.",
    toolCta: "Open the offer review tool",
    disclaimer:
      "This page sets out general principles for reviewing before booking. It does not guarantee any offer or any seller. Always check the terms of your own booking.",
    sourcesLabel: "Sources",
  },
} as const;

export function KnowledgeArticleView({ article }: { article: KnowledgeArticle }) {
  const { locale } = useLanguage();
  const ui = UI[locale];
  const sections = article.sections[locale];
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <article>
      <PageHeader
        icon={BookOpen}
        title={article.title[locale]}
        subtitle={article.summary[locale]}
      />

      <div className="container py-12 md:py-16">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/knowledge"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <Arrow className="size-4" />
            {ui.backLabel}
          </Link>

          <div className="mt-6 rounded-2xl border border-primary/25 bg-primary/5 p-6">
            <p className="font-display text-sm font-bold uppercase tracking-wide text-primary">
              {ui.answerLabel}
            </p>
            <p className="mt-3 text-lg font-semibold leading-relaxed text-foreground">
              {article.answer[locale]}
            </p>
          </div>

          <div className="mt-10 space-y-9">
            {sections.map((section) => (
              <section key={section.h}>
                <h2 className="font-display text-xl font-bold text-foreground md:text-2xl">
                  {section.h}
                </h2>
                {section.p ? (
                  <p className="mt-3 leading-loose text-muted-foreground">{section.p}</p>
                ) : null}
                {section.list ? (
                  <ul className="mt-4 space-y-3">
                    {section.list.map((item) => (
                      <li key={item} className="flex gap-3 leading-loose text-muted-foreground">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <section className="mt-10 border-t border-border pt-6" aria-label={ui.sourcesLabel}>
            <h2 className="font-display text-lg font-bold text-foreground">{ui.sourcesLabel}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {article.sources.map((source) => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 hover:opacity-80">
                    {source.label[locale]}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-12 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-bold text-foreground">{ui.toolTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ui.toolBody}</p>
            <Link
              href="/analyze-offer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {ui.toolCta}
              <Arrow className="size-4" />
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-6 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <CalendarCheck className="size-3.5" />
              {ui.updatedLabel}:{" "}
              <time dateTime={article.updated} className="ltr-nums">
                {article.updated}
              </time>
            </span>
          </div>

          <p className="mt-4 flex gap-2 text-xs leading-relaxed text-muted-foreground">
            <CircleHelp className="mt-0.5 size-3.5 shrink-0" />
            <span>{ui.disclaimer}</span>
          </p>
        </div>
      </div>
    </article>
  );
}
