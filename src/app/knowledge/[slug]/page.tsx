import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KnowledgeArticleView } from "@/components/knowledge-article";
import { articleSlugs, getArticleBySlug } from "@/lib/knowledge-articles";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articleSlugs.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const title = `${article.title.ar} — ${article.title.en}`;
  const description = `${article.summary.ar} ${article.summary.en}`;

  return {
    title,
    description,
    alternates: { canonical: `/knowledge/${article.slug}` },
    openGraph: {
      type: "article",
      title,
      description: article.summary.ar,
      url: `${SITE_URL}/knowledge/${article.slug}`,
    },
  };
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title.ar,
    description: article.summary.ar,
    inLanguage: "ar",
    dateModified: article.updated,
    mainEntityOfPage: `${SITE_URL}/knowledge/${article.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <KnowledgeArticleView article={article} />
    </>
  );
}
