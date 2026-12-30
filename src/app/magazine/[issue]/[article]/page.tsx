import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { canReadMagazineIssue, getMagazineArticle, getMagazineIssue, MAGAZINE_ISSUES, magazineArticlePath } from "@/lib/magazine";
import { pageMetadata } from "@/lib/page-metadata";
import { articleJsonLd, breadcrumbJsonLd, jsonLdHtml } from "@/lib/structured-data";
import styles from "../../magazine.module.css";

type Props = { params: Promise<{ issue: string; article: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return MAGAZINE_ISSUES.filter((issue) => canReadMagazineIssue(issue)).flatMap((issue) =>
    issue.articles.map((article) => ({ issue: issue.slug, article: article.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { issue: issueSlug, article: slug } = await params;
  const issue = getMagazineIssue(issueSlug);
  const article = issue && getMagazineArticle(issue, slug);
  if (!issue || !article || !canReadMagazineIssue(issue)) return {};
  return pageMetadata({
    title: article.sections[0].heading,
    description: article.sections[0].intro,
    path: magazineArticlePath(issue, slug),
    image: "insights",
    ...(issue.status !== "published" ? { robots: { index: false, follow: false } } : {}),
    ...(issue.status === "published" && issue.publishedAt ? { article: { publishedTime: issue.publishedAt, modifiedTime: issue.updatedAt || issue.publishedAt } } : {}),
  });
}

export default async function MagazineArticlePage({ params }: Props) {
  const { issue: issueSlug, article: slug } = await params;
  const issue = getMagazineIssue(issueSlug);
  const article = issue && getMagazineArticle(issue, slug);
  if (!issue || !article || !canReadMagazineIssue(issue)) notFound();
  const path = magazineArticlePath(issue, slug);
  const title = article.sections[0].heading;
  const jsonLd = issue.status === "published" && issue.publishedAt ? [
    articleJsonLd({ headline: title, description: article.sections[0].intro, path, image: "insights", datePublished: issue.publishedAt, dateModified: issue.updatedAt || issue.publishedAt, inLanguage: "ar" }),
    breadcrumbJsonLd([{ name: "الرئيسية", path: "/" }, { name: "المجلة", path: "/magazine" }, { name: issue.title, path: `/magazine/${issue.slug}` }, { name: title, path }]),
  ] : [];
  return <div className={styles.shell} dir="rtl"><div className={styles.inner}>
    {jsonLd.map((data, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(data)} />)}
    <Link href={`/magazine/${issue.slug}`} className={styles.eyebrow}>العدد {issue.number} ← {issue.title}</Link>
    {issue.status !== "published" && <p className={styles.review}>نسخة مراجعة · غير منشورة</p>}
    <article className={styles.article}>
      <h1>{title}</h1><p className={styles.intro}>{article.sections[0].intro}</p>
      {article.sections.map((section, index) => <section key={index} className={index ? styles.part : undefined}>
        {index > 0 && <><h2>{section.heading}</h2><p className={styles.intro}>{section.intro}</p></>}
        {/* Generated at build time by the allowlist importer from the supplied issue. */}
        <div className={styles.content} dangerouslySetInnerHTML={{ __html: section.html }} />
      </section>)}
      <div className={styles.actions}><Link className={`${styles.action} ${styles.secondary}`} href={`/magazine/${issue.slug}#sources`}>مصادر العدد</Link>
        <Link className={styles.action} href={`/magazine/${issue.slug}`}>بقية المقالات</Link></div>
    </article>
  </div></div>;
}
