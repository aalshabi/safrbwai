import styles from "@/components/editorial.module.css";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { InsightList } from "@/components/insights/insight-list";
import {
  AirportStatusBannerLoader,
  AirportStatusCardLoader,
  AirportStatusSidebarLoader,
} from "@/components/airport-status/airport-status-loader";
import { getPublishedInsights } from "@/lib/travel-insights";
import { isNewsletterEnabled } from "@/lib/newsletter/config";
import { NewsletterSignup } from "@/components/newsletter/newsletter-signup";
import { isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { MagazineSubscribeForm } from "@/components/magazine/subscribe-form";
import { itemListJsonLd, jsonLdHtml } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "مرصد السفر العالمي — Global Travel Monitor",
  description:
    "مواضيع سفر حديثة موثقة بمصادرها، مع حالة المطارات، تساعدك على التحقق من الحجز والاختيار الواعي قبل أن تدفع قيمة رحلتك.",
  path: "/insights",
  image: "insights",
});

export default function InsightsPage() {
  const insights = getPublishedInsights();
  const itemList = itemListJsonLd(
    insights.map((insight) => ({ name: insight.title.ar, path: `/insights/${insight.slug}` })),
  );

  return (
    <div className="container py-8 md:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(itemList)} />
      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_19rem] xl:gap-8">
        <div className="min-w-0">
          {/* Mobile: slim banner. Tablet: compact card. Desktop: sidebar below.
              No inner Suspense: a streamed swap above the list would shift it
              (CLS). The route's loading.tsx covers the initial load, and the
              feed call is bounded (see providers.ts). */}
          <AirportStatusBannerLoader className="mb-8 md:hidden" />
          <AirportStatusCardLoader className="mb-10 hidden md:block xl:hidden" />
          <div className={styles.monitor}>
            <InsightList insights={insights} />
          </div>
          <a className="mt-8 block text-lg font-bold underline" href="/flight-cancellation" lang="ar" dir="rtl">
            أُلغيت رحلتك؟ خطواتك وحقوقك وفق اللائحة السعودية
          </a>
          {isNewsletterEnabled() && <NewsletterSignup />}
          {isMagazineSubscribeEnabled() && (
            <div className="mt-8">
              <MagazineSubscribeForm source="insights" />
            </div>
          )}
        </div>
        <div className="hidden xl:block">
          <AirportStatusSidebarLoader />
        </div>
      </div>
    </div>
  );
}
