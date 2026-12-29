import type { Metadata } from "next";
import Link from "next/link";
import { isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import { UnsubscribeConfirm } from "@/components/magazine/unsubscribe-confirm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إلغاء الاشتراك — سافر بوعي",
  description: "إلغاء الاشتراك في مجلة سافر بوعي ونشرة أخبار السفر.",
  // Never indexed: it carries a token identifying one reader's address.
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const raw = params.t;
  const token = typeof raw === "string" ? raw : "";
  const enabled = isMagazineSubscribeEnabled();

  return (
    <div className="container py-10 md:py-16" dir="rtl" lang="ar">
      <div className="mx-auto max-w-xl space-y-6">
        <header className="space-y-3">
          <h1 className="font-display text-3xl font-black">إلغاء الاشتراك</h1>
          <p className="text-muted-foreground">
            اضغط الزر وتُحذف رسائلنا عنك. لا نسألك عن سبب، ولا نطلب منك تسجيل دخول، ولا نرسل لك
            رسالة تأكيد بعدها.
          </p>
        </header>

        {!enabled || !token ? (
          <div className="space-y-3 rounded border border-border p-5">
            <p className="font-bold">
              {token ? "خدمة الاشتراك غير مفعّلة حالياً." : "هذا الرابط لا يحمل رمز إلغاء."}
            </p>
            <p className="text-muted-foreground">
              راسلنا على{" "}
              <a
                href="mailto:SafrBwai@gmail.com"
                className="text-teal underline underline-offset-4"
              >
                SafrBwai@gmail.com
              </a>{" "}
              من البريد المشترك، ويُحذف من القائمة يدوياً.
            </p>
          </div>
        ) : (
          <UnsubscribeConfirm token={token} />
        )}

        <p className="text-sm text-muted-foreground">
          ما نحفظه عنك ولماذا مكتوب في{" "}
          <Link href="/privacy" className="text-teal underline underline-offset-4">
            سياسة الخصوصية
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
