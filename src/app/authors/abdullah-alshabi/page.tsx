import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { SITE_URL } from "@/lib/site-url";
import { jsonLdHtml } from "@/lib/structured-data";
const title = "عبدالله الشعبي";
const description = "عبدالله الشعبي، محرر سافر بوعي وصاحب وكالة سفر.";
const path = "/authors/abdullah-alshabi";
const origin = SITE_URL.replace(/\/$/, "");
export const metadata = pageMetadata({ title, description, path, image: "site" });
const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${origin}${path}`,
  name: title,
  description,
  mainEntity: {
    "@type": "Person",
    "@id": `${origin}${path}#person`,
    name: title,
    description,
    url: `${origin}${path}`,
  },
};
export default function AuthorPage() {
  return <article dir="rtl" className="container py-8 md:py-12 space-y-6">
    <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(profile)} />
      <h1>{title}</h1>
      <p>{description}</p>
      <h2>الدور والارتباط المهني</h2>
      <p>عبدالله الشعبي هو محرر سافر بوعي وصاحب وكالة سفر. نوضح هذا الارتباط التجاري حتى يكون سياق المحتوى واضحًا للقارئ.</p>
      <p>هذه الصفحة تعرّف بصاحب المشروع، ولا تعني أنه راجع كل دليل أو عرض على الموقع. تُنسب مراجعة المحتوى إلى صاحبها فقط عند توثيقها على الصفحة المعنية.</p>
      <p><Link href="/guides">تصفح أدلة السفر</Link></p>
  </article>;
}
