import type { Metadata } from "next";
import { pageMetadata } from "@/lib/page-metadata";
import { AccuracyContent } from "./accuracy-content";

/**
 * The page body is a client component (it reads the locale), and Next.js does
 * not allow a client component to export `metadata`. Without this server
 * wrapper the page fell back to the root layout's metadata, whose canonical is
 * the homepage — so a page listed in sitemap.xml was telling Google its
 * canonical was a different page. The repo already solves this with the same
 * split in src/app/about/.
 */
export const metadata: Metadata = pageMetadata({
  title: "منهج ودقة المحلل — Analyzer method and accuracy",
  description:
    "كيف يُقاس أداء محلل العروض في سافر بوعي: حجم العينة، والدقة والاسترجاع لكل حقل، ومتى تُنشر الأرقام.",
  path: "/method/accuracy",
  image: "tools",
});

export default function AccuracyMethodPage() {
  return <AccuracyContent />;
}
