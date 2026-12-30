import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { canReadMagazineIssue, MAGAZINE_ISSUES, publishedMagazineIssues } from "@/lib/magazine";
import { pageMetadata } from "@/lib/page-metadata";
import { isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { MagazineSubscribeForm } from "@/components/magazine/subscribe-form";
import styles from "./magazine.module.css";

export const metadata: Metadata = pageMetadata({
  title: "مجلة سافر بوعي — الأعداد",
  description: "أعداد سافر بوعي الشهرية: أفكار وجهات، ومقارنات تساعدك على اتخاذ قرار سفر أوضح.",
  path: "/magazine",
  image: "insights",
  ...(!publishedMagazineIssues().length ? { robots: { index: false, follow: false } } : {}),
});

export default function MagazineArchive() {
  const published = publishedMagazineIssues();
  const reviewable = MAGAZINE_ISSUES.filter((issue) => canReadMagazineIssue(issue) && issue.status === "draft");
  return <div className={styles.shell} dir="rtl"><div className={styles.inner}>
    <span className={styles.eyebrow}>مجلة سافر بوعي</span>
    <h1 className={styles.title}>اقرأ الرحلة قبل أن تختارها</h1>
    <p className={styles.intro}>عدد شهري يجمع القصص العملية والاختيارات الموسمية، مع مقالات قابلة للقراءة والمشاركة ونسخة كاملة للتحميل.</p>
    {isMagazineSubscribeEnabled() ? <MagazineSubscribeForm source="magazine" magazineOnly /> : <section className={styles.subscribeNotice} aria-label="الاشتراك في المجلة">
      <h2>اشترك في المجلة الشهرية</h2>
      <p>الاشتراك البريدي غير متاح حاليًا. سيظهر نموذج التسجيل هنا عند تفعيل الخدمة.</p>
    </section>}
    {[...published, ...reviewable].length ? [...published, ...reviewable].map((issue) => <section className={styles.issue} aria-label={`العدد ${issue.number}`} key={issue.slug}>
      <Image className={styles.cover} src={issue.cover} width={360} height={540} alt={`غلاف العدد ${issue.number} من مجلة سافر بوعي`} />
      <div><span className={styles.eyebrow}>العدد {issue.number} · {issue.status === "published" && issue.publishedAt ? issue.publishedAt : issue.plannedDate}</span>
        {issue.status === "draft" && <span className={styles.review}>نسخة مراجعة · غير منشورة</span>}
        <h2>{issue.title}</h2><p className={styles.intro}>{issue.summary}</p>
        <Link className={styles.action} href={`/magazine/${issue.slug}`}>تصفح العدد والمقالات</Link>
      </div>
    </section>) : <p className={styles.review}>العدد الأول قيد المراجعة التحريرية.</p>}
  </div></div>;
}
