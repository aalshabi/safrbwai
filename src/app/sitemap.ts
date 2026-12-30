import type { MetadataRoute } from "next";
import { getReviewedGuides } from "@/lib/guides";
import { isIndexable } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";
import { getPublishedInsights } from "@/lib/travel-insights";
import { publishedMagazineIssues, magazineArticlePath } from "@/lib/magazine";

/**
 * Guides and insights report their own review date as `lastModified`, so a
 * crawler can tell which pages actually changed. Leave undated non-homepage
 * routes undated and preserve the existing homepage entry.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexable()) return [];
  const now = new Date();
  const routes: { path: string; lastModified?: Date | string }[] = [
    { path: "", lastModified: now },
    { path: "/analyze-offer" },
    { path: "/analyze-hotel" },
    { path: "/about" },
    { path: "/corrections" },
    { path: "/method/accuracy" },
    { path: "/authors/abdullah-alshabi" },
    { path: "/guides" },
    ...getReviewedGuides().map((guide) => ({ path: `/guides/${guide.slug}`, lastModified: guide.modifiedAt ?? guide.reviewedAt })),
    { path: "/insights" },
    ...getPublishedInsights().map((insight) => ({
      path: `/insights/${insight.slug}`,
      lastModified: insight.reviewedAt || insight.publishedAt,
    })),
    ...(publishedMagazineIssues().length ? [
      { path: "/magazine", lastModified: publishedMagazineIssues()[0].updatedAt || publishedMagazineIssues()[0].publishedAt! },
      ...publishedMagazineIssues().flatMap((issue) => [
        { path: `/magazine/${issue.slug}`, lastModified: issue.updatedAt || issue.publishedAt! },
        ...issue.articles.map((article) => ({
          path: magazineArticlePath(issue, article.slug), lastModified: issue.updatedAt || issue.publishedAt!,
        })),
      ]),
    ] : []),
    { path: "/privacy" },
    { path: "/terms" },
  ];
  return routes.map(({ path, lastModified }) => ({
    url: `${SITE_URL}${path}`,
    ...(lastModified ? { lastModified } : {}),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
}
