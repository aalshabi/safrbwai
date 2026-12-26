import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { AboutContent } from "./about-content";
import { SITE_ORGANIZATION, jsonLdHtml } from "@/lib/structured-data";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = pageMetadata({
  title: "من نحن — About SafrBwai",
  description: "من يقف وراء سافر بوعي، وكيف يعمل المحتوى، وطرق التواصل الرسمية.",
  path: "/about",
  image: "site",
});

export default function AboutPage() {
  const organization = {
    "@context": "https://schema.org",
    ...SITE_ORGANIZATION,
    contactPoint: {
      "@type": "ContactPoint",
      email: "SafrBwai@gmail.com",
      telephone: "+966556320555",
    },
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "سافر بوعي — SafrBwai",
    url: SITE_URL,
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml([organization, website])} />
    <AboutContent />
  </>;
}
