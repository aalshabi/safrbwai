import type { MetadataRoute } from "next";
import { articleSlugs } from "@/lib/knowledge-articles";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/analyze-hotel",
    "/analyze-destination",
    "/analyze-offer",
    "/compare-hotels",
    "/knowledge",
    "/auth",
    "/privacy",
    "/terms",
    ...articleSlugs.map((slug) => `/knowledge/${slug}`),
  ];
  const now = new Date();
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));
}
