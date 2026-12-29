import Link from "next/link";
import styles from "@/components/editorial.module.css";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { getReviewedGuides } from "@/lib/guides";
import { GuideList } from "@/components/guides/guide-list";
import { isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { MagazineSubscribeForm } from "@/components/magazine/subscribe-form";
import { itemListJsonLd, jsonLdHtml } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "أدلة مراجعة عروض السفر — Offer review guides",
  description:
    "أدلة عملية موثقة بمصادر رسمية لمراجعة السعر الشامل والمشمولات والإلغاء والاسترداد والترانزيت والأمتعة قبل دفع قيمة عرض السفر.",
  path: "/guides",
  image: "guides",
});

export default function GuidesPage() {
  const guides = getReviewedGuides();
  // Match the stage order displayed by GuideList.
  const itemList = itemListJsonLd(
    ["destination", "booking", "travel"].flatMap((stage) =>
      guides.filter((guide) => guide.stage === stage).map((guide) => ({
        name: guide.title.ar,
        path: `/guides/${guide.slug}`,
      })),
    ),
  );
  return (
    <div className={`container py-8 md:py-12 ${styles.guides}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(itemList)} />
      <GuideList guides={guides} />
      {isMagazineSubscribeEnabled() && (
        <div className="mx-auto mt-10 max-w-3xl">
          <MagazineSubscribeForm source="guides" />
        </div>
      )}
      <p dir="rtl" className="mx-auto mt-8 max-w-3xl text-sm">
        <Link href="/authors/abdullah-alshabi" className="text-teal underline underline-offset-4">عن محرر سافر بوعي</Link>
      </p>
    </div>
  );
}
