import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { canReadMagazineIssue, getMagazineIssue, MAGAZINE_ISSUES, magazineArticlePath } from "@/lib/magazine";
import { pageMetadata } from "@/lib/page-metadata";
import { articleJsonLd, jsonLdHtml } from "@/lib/structured-data";
import { isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { MagazineSubscribeForm } from "@/components/magazine/subscribe-form";
import styles from "../magazine.module.css";

type Props = { params: Promise<{ issue: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return MAGAZINE_ISSUES.filter((issue) => canReadMagazineIssue(issue)).map((issue) => ({ issue: issue.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const issue = getMagazineIssue((await params).issue);
  if (!issue || !canReadMagazineIssue(issue)) return {};
  return pageMetadata({
    title: issue.title,
    description: issue.summary,
    path: `/magazine/${issue.slug}`,
    image: "insights",
    ...(issue.status !== "published" ? { robots: { index: false, follow: false } } : {}),
  });
}

export default async function IssuePage({ params }: Props) {
  const issue = getMagazineIssue((await params).issue);
  if (!issue || !canReadMagazineIssue(issue)) notFound();
  const published = issue.status === "published" && Boolean(issue.publishedAt);
  const issuePath = `/magazine/${issue.slug}`;
  const jsonLd = published ? articleJsonLd({
    headline: issue.title,
    description: issue.summary,
    path: issuePath,
    image: "insights",
    datePublished: issue.publishedAt!,
    dateModified: issue.updatedAt || issue.publishedAt!,
    inLanguage: "ar",
  }) : null;
  return <div className={styles.shell} dir="rtl"><div className={styles.inner}>
    {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />}
    <Link href="/magazine" className={styles.eyebrow}>مجلة سافر بوعي ← الأعداد</Link>
    {!published && <p className={styles.review}>نسخة مراجعة · غير منشورة</p>}
    <section className={styles.issue}>
      <Image className={styles.cover} src={issue.cover} width={360} height={540} alt={`غلاف ${issue.title}`} priority />
      <div><span className={styles.eyebrow}>العدد {issue.number} · {published ? issue.publishedAt : issue.plannedDate}</span>
        <h1 className={styles.title}>{issue.title}</h1><p className={styles.intro}>{issue.summary}</p>
        <div className={styles.actions}>
          <Link className={styles.action} href={`${issuePath}/edition`}>اقرأ العدد كاملًا</Link>
          <Link className={`${styles.action} ${styles.secondary}`} href={`${issuePath}/pdf`}>حمّل PDF</Link>
        </div>
        <p>{published ? `نُشر في ${issue.publishedAt}.` : `تاريخ الإصدار المخطط: ${issue.plannedDate}.`} راجع المعلومات المتغيرة قبل الحجز أو السفر.</p>
      </div>
    </section>
    <h2 className={styles.sectionTitle}>من داخل العدد</h2>
    <div className={styles.grid}>{issue.articles.map((article) => <Link className={styles.card} href={magazineArticlePath(issue, article.slug)} key={article.slug}>
      <strong>{article.sections[0].heading}</strong><span>{article.sections[0].intro}</span>
    </Link>)}</div>
    <section className={styles.sources} id="sources"><h2 className={styles.sectionTitle}>مصادر العدد</h2>
      <ol>{issue.sources.map((source) => <li id={source.id} key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.name}</a></li>)}</ol>
      <p>المصادر مرتبطة بالنص وقت إعداد العدد؛ تحقق من التحديثات الرسمية قبل أي قرار يتأثر بموعد أو متطلب دخول.</p>
      <p>إفصاح: رئيس التحرير عبدالله الشعبي يملك وكالة سفر مرخصة. لا يتضمن هذا العدد محتوى مدفوعًا أو روابط عمولة.</p>
      <p>للتصحيحات والملاحظات: safrbwai@gmail.com</p>
    </section>
    {isMagazineSubscribeEnabled() ? <MagazineSubscribeForm source="magazine" magazineOnly /> : <section className={styles.subscribeNotice} aria-label="الاشتراك في المجلة">
      <h2>اشترك في المجلة الشهرية</h2>
      <p>الاشتراك البريدي غير متاح حاليًا. سيظهر نموذج التسجيل هنا عند تفعيل الخدمة.</p>
    </section>}
  </div></div>;
}
