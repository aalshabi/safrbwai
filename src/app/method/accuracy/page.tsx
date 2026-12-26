"use client";

import { useLanguage } from "@/lib/i18n/provider";
import report from "../../../../corpus/report.json";

export default function AccuracyMethodPage() {
  const { locale } = useLanguage();
  const ar = locale === "ar";
  const ready = report.realCount >= 100;
  return (
    <div className="container max-w-3xl py-12 md:py-20" lang={locale} dir={ar ? "rtl" : "ltr"}>
      <h1 className="font-display text-4xl font-extrabold text-foreground">{ar ? "منهج ودقة المحلل" : "Analyzer method and accuracy"}</h1>
      {ready ? (
        <section className="mt-6 leading-8 text-muted-foreground">
          <p>{ar ? "تاريخ القياس" : "Measured"}: {report.measuredAt.slice(0, 10)} — {ar ? "عدد العروض" : "Offers"}: {report.corpusSize}</p>
          <ul>{Object.entries(report.metrics).map(([field, metric]) => (
            <li key={field}>{field}: {ar ? "الدقة" : "Precision"} {metric.precision === null ? (ar ? "غير متاحة" : "unavailable") : (metric.precision * 100).toFixed(1) + "%"}{ar ? "، " : ", "}{ar ? "الاسترجاع" : "Recall"} {metric.recall === null ? (ar ? "غير متاح" : "unavailable") : (metric.recall * 100).toFixed(1) + "%"}</li>
          ))}</ul>
        </section>
      ) : (
        <p className="mt-6 leading-8 text-muted-foreground">{ar ? "القياس العام قيد البناء — سننشر الأرقام بعد اكتمال 100 عرض حقيقي." : "Overall accuracy measurement is in progress. We will publish figures after reviewing 100 real offers."}</p>
      )}
    </div>
  );
}
