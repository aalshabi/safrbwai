import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "@/app/manifest";
import { LEGAL_APPROVAL_NOTICE, LEGAL_CONTENT } from "@/components/legal-page";
import { isPublicBetaFeedbackEnabled, isServerBetaFeedbackEnabled } from "@/lib/feedback/config";
import { KNOWN_REGRESSION_GAPS } from "@/lib/offer-pipeline/regression/load-fixtures";
import { SAFRBWAI_URL } from "@/lib/result-actions/format-questions";
import { SITE_DESCRIPTION, SITE_ROBOTS } from "@/lib/seo";

function readSource(path: string): string {
  return readFileSync(join(process.cwd(), path), "utf8");
}

function legalText(doc: "privacy" | "terms", locale: "ar" | "en"): string {
  return LEGAL_CONTENT[doc][locale].map(({ h, p }) => `${h} ${p}`).join(" ");
}

function legalLinks(doc: "privacy" | "terms", locale: "ar" | "en"): string[] {
  return LEGAL_CONTENT[doc][locale].flatMap(({ links = [] }) => links.map(({ href }) => href));
}

const readme = readSource("README.md");
const privacyAr = legalText("privacy", "ar");
const privacyEn = legalText("privacy", "en");
const termsAr = legalText("terms", "ar");
const termsEn = legalText("terms", "en");

describe("current public product integrity", () => {
  it("states the scoped Product Owner approval without claiming independent legal review", () => {
    expect(LEGAL_APPROVAL_NOTICE.ar).toContain("معتمدة من مالك المنتج");
    expect(LEGAL_APPROVAL_NOTICE.ar).toContain("لا تمثل مراجعة قانونية مستقلة");
    expect(LEGAL_APPROVAL_NOTICE.en).toContain("Approved by the Product Owner");
    expect(LEGAL_APPROVAL_NOTICE.en).toContain("not independent legal review");
  });

  it("describes the text-analysis release without claiming AI, scoring, or inactive tools", () => {
    expect(readme).toContain(
      "سافر بوعي أداة تساعدك على مراجعة المعلومات الواردة في عروض السفر واتخاذ قرار أوضح قبل الحجز."
    );
    expect(readme).toContain(
      "SafrBwai helps you review the information stated in travel offers and make a clearer decision before booking."
    );
    expect(readme).toContain("Text analysis only.");
    expect(readme).toContain("Deterministic rule-based analysis.");
    expect(readme).toContain("No AI or LLM.");
    expect(readme).toContain("PDF files, images, and links are not supported.");
    expect(readme).toContain("Current scope");
    expect(readme).not.toContain("Pre-launch");
    expect(readme).toContain("Results are advisory");

    for (const unsupportedClaim of [
      "AI travel-intelligence platform",
      "منصة الذكاء الاصطناعي",
      "trust score",
      "Swapping in a real AI backend",
      "**Analyze Hotel**",
      "**Analyze Destination**",
      "**Compare Hotels**",
      "saved analyses",
    ]) {
      expect(readme).not.toContain(unsupportedClaim);
    }
  });

  it("keeps the privacy policy aligned with the current Arabic and English flow", () => {
    expect(privacyAr).toContain("لا يوجد تسجيل دخول أو حسابات مستخدمين مفعّلة");
    expect(privacyEn).toContain("Sign-in and user accounts are not enabled");
    // A link is read server-side: public pages only, robots.txt honoured,
    // no cookies, nothing stored or logged.
    expect(privacyAr).toContain("يُرسل الرابط إلى خادم سافر بوعي");
    expect(privacyAr).toContain("ونحترم ملف robots.txt للموقع، ولا نفتح العناوين الداخلية أو الخاصة");
    expect(privacyAr).toContain("لا يُحفظ الرابط ولا الصفحة ولا نصها، ولا يُسجَّل الرابط في سجلات التشغيل");
    expect(privacyEn).toContain("the link is sent to the SafrBwai server");
    expect(privacyEn).toContain("honour the site's robots.txt, and never open internal or private addresses");
    expect(privacyEn).toContain("The link, the page and its text are not stored, and the link is not written to operational logs");
    // PDF and image text is read on the device; the files are never uploaded.
    expect(privacyAr).toContain("يُقرأ نصهما على جهازك داخل المتصفح ولا يُرفعان إلى خوادمنا");
    expect(privacyEn).toContain("its text is read on your device inside the browser and the file is not uploaded to our servers");
    expect(privacyAr).toContain("التي تُحمَّل ملفاتها من موقعنا فقط، ولا تُحفظ الصورة ولا نصها");
    expect(privacyEn).toContain("whose files load from our site only; neither the image nor its text is stored");
    expect(privacyAr).toContain("يُرسل نص العرض إلى API التحليل");
    expect(privacyEn).toContain("the offer text is sent to the analysis API");
    expect(privacyAr).toContain("لا يحفظ التطبيق نص العرض أو نتيجة التحليل في قاعدة بيانات");
    expect(privacyEn).toContain("does not store the offer text or analysis result in a database");
    expect(privacyAr).toContain("لا يُسجل نص العرض أو الدليل المختصر");
    expect(privacyEn).toContain("does not log the offer text or short evidence");
    expect(privacyAr).toContain("لا يدخل هذا الدليل في نص نسخ الأسئلة أو الملخص");
    expect(privacyEn).toContain("excluded from copied questions and summaries");
    expect(privacyAr).toContain("أربعة أحداث محددة فقط");
    expect(privacyAr).toContain("Vercel Web Analytics دون ملفات تعريف الارتباط");
    expect(privacyAr).toContain("نحذف بقية معاملات الرابط قبل الإرسال");
    expect(privacyEn).toContain("Vercel Web Analytics, without cookies");
    expect(privacyEn).toContain("All other link parameters are removed before sending");
    expect(privacyAr).toContain("لا يدخل نص العرض أو الدليل أو النتيجة");
    expect(privacyEn).toContain("only four allowlisted events");
    expect(privacyEn).toContain("offer text, evidence, results, names");
    expect(privacyAr).toContain("تفضيلات اللغة والمظهر");
    expect(privacyEn).toContain("Language and theme preferences");
    expect(privacyAr).toContain("يُرسل فقط النص الذي تراجعه وتؤكده للتحليل");
    expect(privacyEn).toContain("Only the text you review and confirm is sent for analysis");
    expect(privacyAr).toContain("تدعم الواجهة العاملة تحليل النص، واستخراج النص من ملفات PDF والصور على جهازك، وقراءة الصفحة العامة لرابط العرض، وبحث هوية الفندق");
    expect(privacyEn).toContain("supports text analysis, extracting text from PDF files and images on your device, reading the public page of an offer link, and hotel identity search");
    expect(privacyAr).toContain("اسم الفندق، والمدينة الاختيارية، ولغة الواجهة المختارة");
    expect(privacyEn).toContain("hotel name, optional city, and selected interface language");
    expect(privacyAr).toContain("لا يُرسل نص عرض السفر إلى Google");
    expect(privacyEn).toContain("Travel-offer text is not sent to Google");
    expect(privacyAr).toContain("لا يحفظ الإصدار الأول استعلام بحث الفندق أو استجابة Google الخام");
    expect(privacyEn).toContain("does not persist the hotel-search query, raw Google response");
    expect(legalLinks("privacy", "ar")).toContain("https://policies.google.com/privacy");
    expect(legalLinks("privacy", "en")).toContain("https://policies.google.com/privacy");

    for (const removedClaim of [
      "مزوّد المصادقة",
      "When you sign up",
      "Files you upload",
      "قد ترفع ملفات",
      "analysis history is currently stored locally",
      "سجلّ تحليلاتك يُخزَّن",
      "lifetime of your account",
      "طوال فعالية حسابك",
    ]) {
      expect(`${privacyAr} ${privacyEn}`).not.toContain(removedClaim);
    }
  });

  it("names Supabase only for the subscription list, never for offers or accounts", () => {
    // "Supabase" used to be a banned word here, because the policy once claimed
    // offer text and analysis history were kept in it. That claim is still
    // false and the assertions above still forbid it. But the magazine
    // subscription genuinely stores email addresses in Supabase, and a policy
    // that hides where addresses go is the very thing this file exists to
    // prevent. So the word is allowed in exactly one section, and nowhere else.
    for (const locale of ["ar", "en"] as const) {
      const sections = LEGAL_CONTENT.privacy[locale];
      const mentioning = sections.filter((section) => section.p.includes("Supabase"));
      expect(mentioning).toHaveLength(1);
      expect(mentioning[0].h).toBe(
        locale === "ar" ? "الاشتراك في المجلة" : "Magazine signup",
      );
    }

    // The subscription section must say what is kept, and must not quietly
    // widen beyond an address: no name, no IP, no browsing data.
    const [arSignup] = LEGAL_CONTENT.privacy.ar.filter((s) => s.p.includes("Supabase"));
    const [enSignup] = LEGAL_CONTENT.privacy.en.filter((s) => s.p.includes("Supabase"));
    expect(arSignup.p).toContain("لا نحفظ اسمك ولا عنوان الـIP");
    expect(enSignup.p).toContain("We do not store your name, your IP address");
    expect(arSignup.p).toContain("لا نبيع بريدك ولا نؤجّره");
    expect(enSignup.p).toContain("We do not sell or rent your address");
    expect(arSignup.p).toContain("Resend لمعالجة إرسال العدد");
    expect(enSignup.p).toContain("Resend to deliver the issue");
    expect(arSignup.p).toContain("ولا نستخدمه لإرسال أخبار السفر");

    expect(arSignup.p).toContain("safrbwai@gmail.com");
    expect(enSignup.p).toContain("safrbwai@gmail.com");
    // The unsubscribe link is built now (src/lib/magazine-subscribe/token.ts +
    // /unsubscribe), so the policy promises the link. These assertions were the
    // opposite until 2026-12-29 — they guarded against promising a link that did
    // not exist. They now guard the reverse: once a reader is told a link is in
    // every message, the policy must not fall back to describing it as manual.
    expect(arSignup.p).toContain("رابط إلغاء");
    expect(enSignup.p).toContain("unsubscribe link");
    expect(arSignup.p).not.toContain("الإلغاء يدوي اليوم");
    expect(enSignup.p).not.toContain("unsubscribing is handled by hand today");
    // The manual route stays named as the fallback when the link fails.
    expect(arSignup.p).toContain("يدويًا");
    expect(enSignup.p).toContain("by hand");
  });

  it("names every supported source, links included, in the privacy service scope", () => {
    const [arScope] = LEGAL_CONTENT.privacy.ar;
    const [enScope] = LEGAL_CONTENT.privacy.en;
    expect(arScope.h).toBe("نطاق الخدمة");
    expect(arScope.p).toContain("PDF أو صورة، أو من الصفحة العامة لرابط العرض");
    expect(enScope.p).toContain("or taken from the public page of the offer's link");
  });

  it("keeps the terms advisory and removes booking, payment, and external referral claims", () => {
    expect(termsAr).toContain("تحلل النص الذي يقدمه المستخدم فقط");
    expect(termsEn).toContain("analyzes only the text provided by the user");
    expect(termsAr).toContain("لا تتحقق سافر بوعي من هوية البائع");
    expect(termsEn).toContain("does not verify the seller’s identity");
    expect(termsAr).toContain("لا تنفذ سافر بوعي حجزًا أو دفعًا");
    expect(termsEn).toContain("does not make bookings or process payments");
    expect(termsAr).toContain("التحقق من المصدر الرسمي");
    expect(termsEn).toContain("Verify with the official source");
    expect(termsAr).toContain("لا تُدخل بيانات شخصية أو معلومات دفع");
    expect(termsEn).toContain("Do not enter personal or payment information");
    expect(termsAr).toContain("يُحلَّل نص العرض فقط");
    expect(termsAr).toContain("القراءة الآلية للصور وللصفحات قد تخطئ أو تُغفل جزءًا من المحتوى");
    expect(termsAr).toContain("ملاحظات الرابط إرشادية للتحقق وليست حكمًا على موثوقية الموقع");
    expect(termsAr).toContain("بحث هوية الفندق مفعّل ويرسل اسم الفندق والمدينة الاختيارية ولغة الواجهة إلى Google Places API (New)");
    expect(termsAr).toContain("يظهر إسناد Google Maps ورابط المصدر مع البيانات");
    expect(termsEn).toContain("Only the offer text is analyzed");
    expect(termsEn).toContain("Automatic reading of images and pages can get things wrong or miss part of the content");
    expect(termsEn).toContain("Notes about a link are prompts to verify, not a verdict on the site's trustworthiness");
    expect(termsEn).toContain("Hotel identity search is enabled and sends the hotel name, optional city, and interface language to Google Places API (New)");
    expect(termsEn).toContain("Google Maps attribution and a source link appear with the data");
    expect(termsAr).toContain("التقييم وعدد المراجعات والمراجعات والصور والأسعار والتوفر ليست ضمن الإصدار الأول");
    expect(termsEn).toContain("Ratings, review counts, reviews, photos, prices, and availability are not included");
    expect(termsAr).toContain("لا تمثل تحققًا مستقلًا أو توصية من سافر بوعي");
    expect(termsEn).toContain("not independent verification or a recommendation by SafrBwai");
    expect(legalLinks("terms", "ar")).toEqual([
      "https://cloud.google.com/maps-platform/terms",
      "https://policies.google.com/privacy",
    ]);
    expect(legalLinks("terms", "en")).toEqual([
      "https://cloud.google.com/maps-platform/terms",
      "https://policies.google.com/privacy",
    ]);

    for (const removedClaim of [
      "العلاقة مع",
      "قد نوجّهك",
      "Relationship with",
      "when you wish to book we may refer",
      "separate fulfillment party",
      "external fulfillment party",
      "جهة تنفيذ خارجية",
    ]) {
      expect(`${termsAr} ${termsEn}`).not.toContain(removedClaim);
    }
  });

  it("uses accurate SafrBwai metadata, manifest, and JSON-LD descriptions", () => {
    const metadataSources = [
      readSource("src/app/layout.tsx"),
      readSource("src/app/manifest.ts"),
      readSource("src/app/page.tsx"),
      readSource("src/lib/seo.ts"),
    ].join("\n");
    const appManifest = manifest();

    expect(metadataSources).toContain("SafrBwai");
    expect(metadataSources).toContain("travel offers");
    expect(SITE_DESCRIPTION).toContain("مراجعة المعلومات الواردة في عروض السفر");
    expect(appManifest.name).toBe("سافر بوعي — SafrBwai");
    expect(appManifest.description).toContain("عروض السفر");
    expect(metadataSources).not.toContain("ذكاء اصطناعي");
    expect(metadataSources.toLowerCase()).not.toMatch(/\bai\b/);
    expect(metadataSources.toLowerCase()).not.toContain("scoring");
    expect(metadataSources.toLowerCase()).not.toContain("review hotels, destinations");
  });

  it("preserves the site URL, public indexing, disabled feedback, and zero known gaps", () => {
    expect(SAFRBWAI_URL).toBe("https://www.safrbwai.com");
    expect(SITE_ROBOTS).toEqual({ index: true, follow: true });
    expect(isPublicBetaFeedbackEnabled("false")).toBe(false);
    expect(isServerBetaFeedbackEnabled("false")).toBe(false);
    expect(KNOWN_REGRESSION_GAPS).toEqual({});
  });

  it("keeps account entry points disabled across navigation, CTA, and the auth page", () => {
    const navbarSource = readSource("src/components/layout/navbar.tsx");
    const ctaSource = readSource("src/components/home/cta.tsx");
    const authPageSource = readSource("src/app/auth/page.tsx");
    const unavailableSource = readSource("src/components/auth-unavailable.tsx");

    expect(navbarSource).not.toContain('href="/auth"');
    expect(navbarSource).not.toContain('href="/auth?mode=signup"');
    expect(ctaSource).toContain('href="/analyze-offer"');
    expect(ctaSource).not.toContain("/auth");
    expect(authPageSource).toContain("AuthUnavailable");
    expect(authPageSource).not.toContain("AuthForm");
    expect(unavailableSource).not.toMatch(/supabase|createClient|fetch\s*\(|<form/i);
  });
});
