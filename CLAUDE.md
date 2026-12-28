# سافر بوعي — SafrBwai

> **هذا الملف يصف هذا المستودع كما هو اليوم.** إن خالفه أي ملف آخر، فهذا الملف هو الساري.
> للفريق ولقواعد العمل التحريري: `ops/content-os/TEAM.md`.
> **آخر تحقق:** 2026-12-28 — من الكود نفسه، لا من ذاكرة جلسة سابقة.

## ما هو هذا المشروع

أداة تساعد المسافر على **مراجعة المعلومات الواردة في عرض سفر نصي** قبل الحجز.
المستودع: `aalshabi/safrbwai` · **الفرع الذي ينشر فعلياً على `www.safrbwai.com` هو `claude/demo-integrity-fixes`**،
لا `main`. التحقق: رأس `Content-Security-Policy` الذي يرسله الدومين مطابق لمصفوفة `csp` في
`next.config.mjs` على هذا الفرع، ومسارات مثل `/guides` و`/insights` و`/about` موجودة هنا فقط.
فرع `main` قديم ومعزول — لا تأخذ منه الحقيقة، ولا تدفع إليه افتراضاً.

### نطاق ما قبل الإطلاق — قيود ملزمة
هذه ليست أمنيات، بل حدود المنتج الحالية المعلنة في `README.md`. **لا تتجاوزها بلا قرار صريح:**

- تحليل **نصي فقط**. لا PDF، ولا صور، ولا روابط، في مسار الإنتاج المعلن — وإن كان هذا الفرع
  يحوي مساري OCR/PDF/URL قيد العمل (`src/lib/offer-input/`)؛ تحقق من حالتها قبل الاعتماد عليها.
- التحليل **حتمي قائم على قواعد**. **لا AI ولا LLM في مسار التحليل.**
- عربي وإنجليزي.
- **لا تُحفظ نصوص العروض ولا نتائج التحليل في قاعدة بيانات.**
- حسابات المستخدمين غير مفعّلة في التدفق الحالي.
- Feedback معطّل، ولا Analytics خارجي فعّال ولا أدوات تتبع تسويقي.
- النتائج استشارية، ولا تضمن صحة العرض ولا البائع. أي نص يوحي بالضمان خطأ منتج لا خطأ صياغة.

## التقنية

Next.js (App Router) · React · TypeScript · Tailwind · Vitest · Supabase (مهيأ، والتدفق الحالي لا يعتمد عليه) ·
النشر على Vercel.

```bash
npm ci               # تثبيت التبعيات — لازم بعد أي استنساخ جديد
npm run dev          # تشغيل محلي
npm run test         # vitest run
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
                  analyze-destination · compare-hotels · flight-cancellation ·
                  knowledge · guides · insights · about · corrections ·
                  method · authors · dashboard · admin · auth · privacy · terms
    api/          مسارات الـAPI (offer/analyze وغيرها)
    globals.css   توكنات الهوية الأساسية (انظر قسم الهوية أدناه — الهوية الفعلية طبقة أعلى)
    layout.tsx    الخطوط والـ metadata و SITE_URL و IdentitySurface
    icon.svg      العلامة — الشعار الجديد (brand/20261222)
  components/
    brand/        identity.css · identity-surface.tsx — طبقة الهوية الحالية، مطبّقة على كل الموقع
    home · analyzers · offer-input · knowledge-engine · guides · content ·
    admin · auth · layout · shared · ui
  lib/
    offer-pipeline/   قلب المنتج: normalize · extractors · analysis ·
                      capabilities · regression
    offer-input/   OCR وPDF وقراءة الروابط — قيد التطوير، تحقق من حالة اختباراتها
    hotel-data/ · knowledge.ts · knowledge-articles.ts · guides.ts ·
    travel-insights.ts · seo.ts · structured-data.ts · page-metadata.ts ·
    i18n/ · supabase/ · auth/ · storage.ts
  middleware.ts
docs/archive/     تقارير ولقطات حالة قديمة من مراحل سابقة — سياق تاريخي، لا مرجعاً للحاضر
ops/content-os/   تشغيل المحتوى: TEAM.md · سجل الحقائق · القوالب · الطلبات
.claude/agents/   15 وكيلاً متخصصاً
```

## الهوية البصرية

المصدر الحقيقي للهوية هو **`src/components/brand/identity.css`** مطبّقاً عبر
**`IdentitySurface`** في `src/app/layout.tsx` — نسخة `brand/20261222`، مطبّقة على كامل الموقع
(المسارات التحريرية والأدوات بتمييز `data-brand-surface`). هذه هي الهوية الحيّة فعلاً، لا توكنات
`globals.css` الأساسية التي تبقى قديمة (تركواز `#00A7B6` كأساسي) ولا تُستعمل مباشرة بعد تطبيق الطبقة.

- **أساسي:** كحلي `#0D1B3A` (لا التركواز) · تركواز العمل `#006A72` نهاراً / `#2ED7D1` ليلاً
- **استدارة:** `4px`
- **الخطوط:** `Edition` (= Tajawal 800/900) للعناوين · `Reading` (= IBM Plex Sans Arabic 400/700) للنص —
  ملفات woff2 تحت `public/brand/20261222/fonts/`
- **العلامة:** `src/app/icon.svg` ومجلد `public/brand/20261222/assets/Logo/`

قبل أي تغيير بصري: اقرأ `identity.css` فعلياً، لا هذا الملخص.

## قواعد العمل

1. **لا نشر ولا دمج بلا إذن صريح.** الدفع إلى `claude/demo-integrity-fixes` هو ما ينشر على
   `www.safrbwai.com` — تعامل معه كفرع إنتاج، لا كفرع عمل عادي. تحقق من حالة Vercel (المشروع ←
   Settings ← Git) قبل أن تعد أحداً بنشر، فهذا لم يُتحقق من داخل الكود وحده.
2. **لا تلمس الصفحة الرئيسية** بلا إذن منفصل.
3. **لا تغيّر نصوص الخصوصية أو الشروط ولا CSP** بلا اعتماد.
4. **الاختبارات الآلية لا تتصل بأنظمة حية.**
5. **لا أسرار في المتصفح ولا في المحادثة.** المفاتيح يدخلها عبدالله بنفسه.
6. **لا بيانات عملاء في المستودع.**
7. **أصغر تغيير يكفي.** لا تعيد كتابة ملف لإصلاح سطر.
8. **لا تعلن نجاحاً بلا دليل:** نتيجة أمر، أو صفحة حية، أو سجل نشر.

## الفريق

15 وكيلاً في `.claude/agents/`، موزعين على: قيادة · تحرير ومحتوى · تحقق وجودة · نمو ومنصات · تقني · شراكات.
**ابدأ من `safrbwai-lead`** — هو الموزّع والوكيل الوحيد الذي يكلّمه عبدالله مباشرة. التفاصيل
وقواعد المؤشرات في `ops/content-os/TEAM.md`.

نموذج العمل: **منصة توعوية. لا بيع مباشر، ولا حجوزات، ولا عمولات.** انتهى الارتباط بـ Sky Global
Holidays في 2026-10-29 بقرار عبدالله — لا رقماً ولا رابط وكالة ولا وكيلاً مرتبطاً بسكاي في هذا
المستودع.

## ما ليس في هذا المستودع

- لا فرع `claude/demo-integrity-fixes` *قديم أو مهمل* — هو فرع الإنتاج الفعلي، كما ورد أعلاه.
- لا يوجد مجلد `C:\apps\Travel consciously`، ولا علاقة لهذا المستودع بأي مشروع HTML ثابت سابق.
