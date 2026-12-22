# سافر بوعي — SafrBwai

> **هذا الملف يصف هذا المستودع كما هو اليوم.** إن خالفه أي ملف آخر، فهذا الملف هو الساري.
> للفريق ولقواعد العمل التحريري: `ops/content-os/TEAM.md`.
> **آخر تحقق:** 2026-12-22 — من الكود نفسه، لا من ذاكرة جلسة سابقة.

## ما هو هذا المشروع

أداة تساعد المسافر على **مراجعة المعلومات الواردة في عرض سفر نصي** قبل الحجز.
المستودع: `aalshabi/safrbwai` · الفرع: `main`.

### نطاق ما قبل الإطلاق — قيود ملزمة
هذه ليست أمنيات، بل حدود المنتج الحالية المعلنة في `README.md`. **لا تتجاوزها بلا قرار صريح:**

- تحليل **نصي فقط**. لا PDF، ولا صور، ولا روابط.
- التحليل **حتمي قائم على قواعد**. **لا AI ولا LLM في مسار التحليل.**
- عربي وإنجليزي.
- **لا تُحفظ نصوص العروض ولا نتائج التحليل في قاعدة بيانات.**
- حسابات المستخدمين غير مفعّلة في التدفق الحالي.
- Feedback معطّل، ولا Analytics ولا أدوات تتبع تسويقي.
- النتائج استشارية، ولا تضمن صحة العرض ولا البائع. أي نص يوحي بالضمان خطأ منتج لا خطأ صياغة.

## التقنية

Next.js 15.5 (App Router) · React 19 · TypeScript · Tailwind · Vitest 3 · Supabase (مهيأ، والتدفق الحالي لا يعتمد عليه) · النشر على Vercel.

```bash
npm run dev          # تشغيل محلي
npm run test         # vitest run — 72 ملف اختبار
npm run typecheck    # tsc --noEmit
npm run lint         # next lint
npm run build        # next build
npm run test:regression   # اختبارات انحدار مسار العروض
```

**قبل أي دفع، شغّل الأربعة الأولى وأعلن أرقامها.** لا تقل «يعمل» قبل أن ترى نتيجة.

## الهيكل

```
src/
  app/            صفحات App Router: page · analyze-offer · analyze-hotel ·
                  analyze-destination · compare-hotels · knowledge ·
                  dashboard · admin · auth · privacy · terms
    api/          feedback · hotels/search · offer/analyze
    globals.css   توكنات الهوية
    layout.tsx    الخطوط والـ metadata و SITE_URL
    icon.svg      علامة البوصلة
  components/     home · analyzers · offer-input · knowledge-engine ·
                  admin · auth · layout · guide · shared · ui
  lib/
    offer-pipeline/   قلب المنتج: normalize · extractors · analysis ·
                      capabilities · regression
    hotel-data/ · knowledge.ts · seo.ts · i18n/ · supabase/ · auth/ ·
    storage.ts · result-actions/ · guide/ · admin-analytics.ts
  middleware.ts
ops/content-os/   تشغيل المحتوى: TEAM.md · سجل الحقائق · القوالب · الطلبات
.claude/agents/   14 وكيلاً متخصصاً
```

## الهوية البصرية

المصدر الوحيد: **`src/app/globals.css`**. لا تأخذ ألواناً من أي مكان آخر.

- **تركواز `#00A7B6`** (`--primary`, `186 100% 36%`) — الأساسي
- **كحلي `#0D1B3A`** (`--secondary`, `222 63% 14%`) — الثانوي ولون النص
- حدود `214 32% 91%` · استدارة `--radius: 0.85rem`
- وضع ليلي كامل تحت `.dark`
- **الخطوط:** Tajawal للعناوين (`--font-display`) · IBM Plex Sans Arabic للنص (`--font-sans`)
- **العلامة:** `src/app/icon.svg` — مربع كحلي، دائرة بوصلة تركوازية، إبرة

## قواعد العمل

1. **لا نشر ولا دمج بلا إذن صريح.** الدفع إلى `main` ينشر على Vercel.
2. **لا تلمس الصفحة الرئيسية** بلا إذن منفصل.
3. **لا تغيّر نصوص الخصوصية أو الشروط ولا CSP** بلا اعتماد.
4. **الاختبارات الآلية لا تتصل بأنظمة حية.**
5. **لا أسرار في المتصفح ولا في المحادثة.** المفاتيح يدخلها عبدالله بنفسه.
6. **لا بيانات عملاء في المستودع.**
7. **أصغر تغيير يكفي.** لا تعيد كتابة ملف لإصلاح سطر.
8. **لا تعلن نجاحاً بلا دليل:** نتيجة أمر، أو صفحة حية، أو سجل نشر.

## الفريق

14 وكيلاً في `.claude/agents/`، موزعين على: قيادة · تحرير ومحتوى · تحقق وجودة · نمو ومنصات · تقني · شراكات.
**ابدأ من `safrbwai-lead`** — هو الموزّع. التفاصيل وقواعد المؤشرات في `ops/content-os/TEAM.md`.

نموذج العمل: **منصة توعوية. لا بيع مباشر، ولا حجوزات، ولا عمولات.** انتهى الارتباط بـ Sky Global Holidays في 2026-10-29.

## ما ليس في هذا المستودع

- **لا يوجد `src/lib/travel-insights.ts` ولا مسار `/insights` ولا نظام مقالات.** أي وثيقة تذكرها تتحدث عن مستودع آخر غير مرفوع لهذه الجلسة.
- لا يوجد فرع `claude/demo-integrity-fixes`. الفروع على الأصل: `main` فقط (وفروع عمل مؤقتة).
- لا يوجد مجلد `C:\apps\Travel consciously`. النسخة السابقة من هذا الملف كانت تصف مشروع HTML ثابت لا علاقة له بهذا الكود.
