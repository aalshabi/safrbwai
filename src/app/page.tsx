import Image from "next/image";
import Link from "next/link";
import { withFeaturedTikTok } from "@/lib/social/featured-tiktok";
import { EditorialHome } from "@/components/editorial/front";
import { Hero } from "@/components/home/hero";
import { Benefits } from "@/components/home/benefits";
import { Journey } from "@/components/home/journey";
import { Features } from "@/components/home/features";
import { HowItWorks } from "@/components/home/how-it-works";
import { Pillars } from "@/components/home/pillars";
import { CTA } from "@/components/home/cta";
import { isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { MagazineSubscribeForm } from "@/components/magazine/subscribe-form";
import { LatestInsights } from "@/components/home/latest-insights";
import { SocialHighlights } from "@/components/home/social-highlights";
import { getLatestInsights } from "@/lib/travel-insights";
import { getCachedTikTokStrip } from "@/lib/tiktok/latest-videos";
import { getCachedXStrip } from "@/lib/x/latest-posts";

// Neutral structured data for the travel-offer review tool.
const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "SafrBwai — سافر بوعي",
  description:
    "A tool that helps travelers review information stated in travel offers before booking.",
  inLanguage: ["ar", "en"],
};

// The social strips read their weekly selections; the page is rebuilt at most every 12 hours.
export const revalidate = 43200;

export default async function HomePage() {
  const insights = getLatestInsights(3);
  const [tiktok, x] = await Promise.all([getCachedTikTokStrip(), getCachedXStrip()]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
      <EditorialHome>
        <Hero />
        <Journey />
        <Benefits />
        <LatestInsights insights={insights} />
        <SocialHighlights tiktok={withFeaturedTikTok(tiktok)} x={x} />
        <Features />
      </EditorialHome>
      <section className="border-y border-border bg-background py-10" aria-labelledby="inaugural-magazine-title" dir="rtl">
        <div className="container mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-7 md:justify-start">
          <Link href="/magazine/2027-01" aria-label="تصفح العدد التأسيسي من مجلة سافر بوعي">
            <Image
              src="/magazine/2027-01/cover.webp"
              alt="غلاف العدد التأسيسي: وين نسافر في 2027؟"
              width={160}
              height={240}
              className="rounded-md shadow-md"
            />
          </Link>
          <div className="max-w-xl space-y-3 text-right">
            <p className="text-sm font-semibold text-teal">مجلة سافر بوعي · العدد التأسيسي · يناير 2027</p>
            <h2 id="inaugural-magazine-title" className="text-2xl font-bold text-foreground">وين نسافر في 2027؟</h2>
            <p className="text-muted-foreground">18 صفحة من أفكار الوجهات ومقارنات تساعدك تختار رحلتك بوعي، دون إعلانات مدفوعة أو روابط عمولة.</p>
            <div className="flex flex-wrap gap-4">
              <Link href="/magazine/2027-01" className="inline-flex min-h-11 items-center font-bold text-teal underline underline-offset-4">اقرأ العدد</Link>
              <Link href="/magazine/2027-01/pdf" className="inline-flex min-h-11 items-center text-foreground underline underline-offset-4">تحميل PDF</Link>
            </div>
          </div>
        </div>
      </section>
      {isMagazineSubscribeEnabled() && (
        <section className="section">
          <div className="container mx-auto max-w-2xl">
            <MagazineSubscribeForm source="home" />
          </div>
        </section>
      )}
      <HowItWorks />
      <Pillars />
      <CTA />
    </>
  );
}
