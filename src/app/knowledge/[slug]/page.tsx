import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/page-metadata";
import { PREVIEW_PAGE_ROBOTS } from "@/lib/seo";
import { articleJsonLd, breadcrumbJsonLd, jsonLdHtml, SECTION_NAMES } from "@/lib/structured-data";
import { articleSlugs, getArticleBySlug } from "@/lib/knowledge-articles";
import { KnowledgeArticleView } from "@/components/knowledge-article";

type Props = { params: Promise<{ slug: string }> };

/**
 * These articles live under the `/knowledge` preview section, which is
 * deliberately unindexed (see seo.ts PREVIEW_PAGE_ROBOTS). Only the
 * prerendered slugs exist; any other path is a real 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return articleSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticleBySlug((await params).slug);
  if (!article) return {};
  return pageMetadata({
    title: article.title.ar,
    description: article.summary.ar,
    path: `/knowledge/${article.slug}`,
    image: "site",
    robots: PREVIEW_PAGE_ROBOTS,
  });
}

export default async function Page({ params }: Props) {
  const article = getArticleBySlug((await params).slug);
  if (!article) notFound();

  const jsonLd = [
    articleJsonLd({
      headline: article.title.ar,
      description: article.summary.ar,
      path: `/knowledge/${article.slug}`,
      image: "site",
      dateModified: article.updated,
      inLanguage: ["ar", "en"],
    }),
    breadcrumbJsonLd([
      { name: SECTION_NAMES.home, path: "/" },
      { name: "معرفة السفر", path: "/knowledge" },
      { name: article.title.ar, path: `/knowledge/${article.slug}` },
    ]),
  ];

  return (
    <>
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(data)} />
      ))}
      <KnowledgeArticleView article={article} />
    </>
  );
}
