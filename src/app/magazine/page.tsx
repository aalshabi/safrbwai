import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { MagazineSubscribeForm } from "@/components/magazine/subscribe-form";

export const metadata: Metadata = pageMetadata({
  title: "مجلة سافر بوعي — SafrBwai magazine",
  description:
    "عدد شهري يقرأه المسافر قبل أن يدفع: مقارنات وجهات، وأدوات فحص العروض والفنادق، وما تغيّر فعلاً في السفر. اشترك ويصلك على بريدك مجاناً.",
  path: "/magazine",
  image: "site",
});

export default function MagazinePage() {
  const enabled = isMagazineSubscribeEnabled();
  return (
    <div className="container py-10 md:py-16" dir="rtl" lang="ar">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="space-y-3">
          <p className="text-sm font-bold text-teal">مجلة شهرية</p>
          <h1 className="font-display text-3xl font-black md:text-4xl">مجلة سافر بوعي</h1>
          <p className="text-muted-foreground">
            عدد شهري واحد، يقرأه المسافر قبل أن يدفع. مقارنات بين الوجهات بشروط متساوية، وأدوات
            بسيطة لفحص أي فندق أو عرض، وما تغيّر فعلاً في قواعد السفر هذا الشهر.
          </p>
        </header>

        <section className="space-y-3 rounded border border-border p-5">
          <h2 className="font-display text-lg font-bold">ماذا يصلك</h2>
          <ul className="list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
            <li>العدد الشهري كاملاً، مجاناً، بلا إعلان مدفوع.</li>
            <li>أهم ما تغيّر في السفر — تأشيرات ورسوم وقواعد طيران — حين يتغيّر، لا بعد شهر.</li>
            <li>الرأي التحريري مفصولاً عن المعلومة، ومصدر كل معلومة مذكور.</li>
          </ul>
          <p className="text-sm text-muted-foreground">
            سافر بوعي منصة توعوية: لا تبيع رحلات، ولا تحجز، ولا تأخذ عمولة.
          </p>
        </section>

        {enabled ? (
          <MagazineSubscribeForm source="magazine" />
        ) : (
          <section className="rounded border border-border bg-card p-6">
            <h2 className="font-display text-lg font-bold">الاشتراك يُفتح قريباً</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              نجهّز العدد التأسيسي. حتى يفتح الاشتراك، تجد الجديد في{" "}
              <Link href="/insights" className="underline hover:text-teal">
                مرصد السفر
              </Link>{" "}
              و
              <Link href="/guides" className="underline hover:text-teal">
                الأدلة
              </Link>
              .
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
