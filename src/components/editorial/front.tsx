"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/lib/i18n/provider";
import s from "./front.module.css";

function Story({ photo, category, title, href }: {
  photo: string;
  category: string;
  title: string;
  href: string;
}) {
  return (
    <article>
      <Image src={`/edition/${photo}.jpg`} width={900} height={500} alt="" unoptimized />
      <div className={s.category}>{category}</div>
      <h3><Link href={href}>{title}</Link></h3>
    </article>
  );
}

export function EditorialHome({ children }: { children: ReactNode }) {
  const { locale } = useLanguage();
  const ar = locale === "ar";
  const guides = [
    ["cancellation-and-changes", ar ? "إلغاء مجاني… إلى أي ساعة بالضبط؟" : "When exactly does free cancellation end?"],
    ["luggage-and-carry-on", ar ? "كيف تختار حقيبة السفر والحقيبة اليدوية؟" : "How do you choose a suitcase and carry-on?"],
    ["total-price-and-inclusions", ar ? "سعر العرض للفرد أو لكل المسافرين؟" : "Is the price per person or for everyone?"],
  ];

  return (
    <>
      <div className={s.paper}>
        <div className={s.front}>
          <article className={s.lead}>
            <Image src="/edition/prague.jpg" alt="" width={1200} height={720} unoptimized priority />
            <div className={s.category}>
              {ar ? "قرار الحجز" : "Booking decisions"} <span>/</span> {ar ? "مقارنة العروض" : "Comparing offers"}
            </div>
            <h1>
              <Link href="/guides/total-price-and-inclusions">
                {ar ? <>أيّ عرض سفر أوفر؟<br />قارن السعر وما يشمله</> : "Which offer costs less? Compare prices and inclusions"}
              </Link>
            </h1>
            <p>{ar
              ? "قد توفّر في سعر الليلة وتدفع الفرق في التنقّل. جرّب مقارنة عرضين لنفس التواريخ وعدد المسافرين قبل ما تختار فندقك."
              : "A cheaper room can mean higher transport costs. Compare two offers for the same dates and group size before choosing your hotel."}</p>
            <span className={s.read} aria-hidden>{ar ? "راجع السعر وما يشمله　←" : "Check the total and inclusions →"}</span>
          </article>

          <section className={s.news}>
            <h2><Link href="/insights">{ar ? "مرصد السفر" : "Travel monitor"}</Link></h2>
            <Story photo="plane" href="/insights/flight-cancelled-saudi-airports-rights"
              category={ar ? "حقوق المسافر" : "Passenger rights"}
              title={ar ? "ألغت الشركة رحلتك من مطار سعودي؟ ما خياراتك قبل قبول البديل؟" : "Flight from a Saudi airport cancelled? Check your options before rebooking"} />
            <Story photo="hotel" href="/insights/verify-hotel-booking-site"
              category={ar ? "حجوزات الفنادق" : "Hotel bookings"}
              title={ar ? "كيف تتحقّق من موقع حجز الفندق قبل الدفع؟" : "How can you verify a hotel booking site before paying?"} />
          </section>

          <aside>
            <h2><Link href="/guides">{ar ? "أدلة السفر" : "Travel guides"}</Link></h2>
            <ol>
              {guides.map(([slug, title], index) => (
                <li key={slug}>
                  <span aria-hidden>0{index + 1}</span>
                  <Link href={`/guides/${slug}`}>{title}</Link>
                </li>
              ))}
            </ol>
            <div className={s.note}>
              <div className={s.category}>{ar ? "سؤال قبل الدفع" : "Before paying"}</div>
              <h3>{ar ? "متأكد من فرع الفندق؟" : "Right hotel branch?"}</h3>
              <p>{ar ? "طابق اسم الفندق وموقعه مع تفاصيل العرض." : "Match the hotel name and location to your offer."}</p>
              <Link href="/analyze-hotel">{ar ? "راجع هوية الفندق　←" : "Check hotel identity →"}</Link>
            </div>
          </aside>
        </div>

        <section className={s.features} id="destinations">
          <h2>{ar ? "من المطار إلى الوجهة" : "From airport to destination"}</h2>
          <div>
            <Story photo="airport" href="/guides/before-travel-checklist"
              category={ar ? "قبل المغادرة" : "Before departure"}
              title={ar ? "قائمة تراجعها قبل السفر" : "Your pre-trip checklist"} />
            <Story photo="bags" href="/guides/transit-and-baggage"
              category={ar ? "رحلات الربط" : "Connecting flights"}
              title={ar ? "اسأل عن المحطة الأخيرة لحقيبتك" : "Check where your bag is tagged to"} />
            <Story photo="maldives" href="/guides/maldives-trip-planning"
              category={ar ? "المالديف" : "Maldives"}
              title={ar ? "من المطار إلى الجزيرة… وش يشمل الحجز؟" : "Airport to island… what’s included?"} />
          </div>
        </section>
      </div>
      <details className={s.more}>
        <summary>{ar ? "المزيد من المرصد ومنصاتنا وأدوات السفر" : "More stories, social highlights and travel tools"}</summary>
        {children}
      </details>
    </>
  );
}
