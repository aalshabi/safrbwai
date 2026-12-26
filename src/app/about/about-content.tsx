"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/provider";

export function AboutContent() {
  const { locale } = useLanguage();
  const ar = locale === "ar";

  return (
    <div className="container max-w-3xl py-12 md:py-20">
      <h1 className="font-display text-4xl font-extrabold text-foreground">
        {ar ? "من نحن" : "About us"}
      </h1>
      <p className="mt-6 text-lg leading-8 text-muted-foreground">
        {ar
          ? "سافر بوعي يساعدك تفهم عرض السفر قبل الحجز. نوضح لك ما يشمله السعر، وما يحتاج تأكيدًا، والأسئلة التي تستحق أن تسألها قبل لا تدفع."
          : "SafrBwai helps you understand a travel offer before booking. We highlight what the price includes, what needs confirmation, and the questions worth asking before you pay."}
      </p>
      <p className="mt-4 leading-8 text-muted-foreground">
        {ar ? "المسؤول عن المشروع: " : "Project lead: "}
        <Link href="/authors/abdullah-alshabi" className="text-teal underline">عبدالله الشعبي</Link>
        .
      </p>
      <h2 className="mt-12 font-display text-2xl font-bold text-foreground">
        {ar ? "كيف نعمل" : "How we work"}
      </h2>
      <p className="mt-4 leading-8 text-muted-foreground">
        {ar
          ? "نراجع المعلومات بمصادر واضحة ونفصل الحقائق عن النصائح. قراراتنا التحريرية مستقلة عن بيع الرحلات."
          : "We use clear sources and distinguish facts from advice. Our editorial decisions are independent of travel sales."}
      </p>
      <p className="mt-4 leading-8 text-muted-foreground">
        {ar
          ? "لا توجد علاقة تجارية بين سافر بوعي وسكاي العالمية للعطلات."
          : "SafrBwai has no commercial relationship with Sky Global Holidays."}
      </p>
      <h2 className="mt-12 font-display text-2xl font-bold text-foreground">
        {ar ? "التواصل الرسمي" : "Official contact"}
      </h2>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-teal">
        <li><a href="https://www.tiktok.com/@safrbwai">TikTok</a></li>
        <li><a href="https://x.com/SafrBwai">X</a></li>
        <li><a href="https://www.youtube.com/@abdullahtravellab">YouTube</a></li>
        <li><a href="mailto:SafrBwai@gmail.com">SafrBwai@gmail.com</a></li>
        <li><a href="tel:+966556320555" dir="ltr">+966 55 632 0555</a></li>
      </ul>
    </div>
  );
}
