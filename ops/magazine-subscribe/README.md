# الاشتراك في المجلة — تشغيل

النظام **مبني ومعطّل**. لا يظهر الحقل لأي زائر، ولا يُحفظ أي بريد، حتى تُنفَّذ الخطوات الثلاث أدناه بالترتيب.

## 1) اعتماد نص الخصوصية

`PRIVACY-DRAFT.md` في هذا المجلد هو النص المقترح لإضافته إلى `src/app/privacy/page.tsx`.
**لم يُضَف بعد**، لأن تغيير نصوص الخصوصية يحتاج اعتمادك (قاعدة 3 في `CLAUDE.md`).

نموذج يجمع بريداً وصفحة خصوصية لا تذكره = عيب منتج، لا فجوة صياغة. لا تُفعّل قبل الاعتماد.

## 2) جدول قاعدة البيانات

في Supabase ← SQL Editor:

```sql
create table public.magazine_subscribers (
  email          text primary key,
  wants_magazine boolean not null default true,
  wants_news     boolean not null default true,
  consented_at   timestamptz not null,
  source         text not null,
  updated_at     timestamptz not null default now()
);
alter table public.magazine_subscribers enable row level security;
-- لا توجد أي policy: المفتاح العام (anon) لا يقرأ ولا يكتب هنا إطلاقاً.
-- الخادم وحده يكتب، بمفتاح service_role.
```

`enable row level security` بلا policy يعني أن المفتاح العام الظاهر في المتصفح
(`NEXT_PUBLIC_SUPABASE_ANON_KEY`) **لا يستطيع قراءة قائمة المشتركين ولا الكتابة فيها**.
هذا مقصود: قائمة البريد ليست بيانات عامة.

## 3) متغيرات البيئة في Vercel

| المتغير | القيمة | ملاحظة |
|---|---|---|
| `MAGAZINE_SUBSCRIBE_ENABLED` | `true` | المفتاح الرئيسي |
| `SUPABASE_SERVICE_ROLE_KEY` | مفتاح service_role | **سرّي.** بلا `NEXT_PUBLIC_` إطلاقاً |
| `MAGAZINE_SUBSCRIBE_TABLE` | (اختياري) | الافتراضي `magazine_subscribers` |

**عبدالله يدخل المفاتيح بنفسه.** لا تُكتب في المستودع ولا في المحادثة.

`SUPABASE_SERVICE_ROLE_KEY` يتجاوز كل قواعد RLS. لو تسرّب إلى المتصفح، يُقرأ كل شيء في
المشروع. ولهذا يُقرأ في `src/app/api/magazine-subscribe/route.ts` على الخادم فقط.

## ما لم يُبنَ بعد

**إرسال المجلة نفسها.** النظام يجمع المشتركين فقط. الإرسال الفعلي يحتاج قراراً منفصلاً:
خدمة إرسال (Resend أو ما شابه) وقالب الرسالة.

**رابط الإلغاء التلقائي.** غير مبني. وبقرار عبدالله في 2026-12-29، الإلغاء يدوي اليوم:
يراسل المشترك `SafrBwai@gmail.com` فيُحذف صفه من `magazine_subscribers`. نص الخصوصية
ونص النموذج كلاهما يقول ذلك صراحة، فلا يوجد وعد غير منفَّذ، ولا مانع من إرسال العدد الأول.

لكن اليدوي يكبر معك: كل إلغاء يمرّ على عبدالله شخصياً. ابنِ رابط الإلغاء قبل أن تتجاوز
القائمة العشرات، لا بعدها — ومتى بُني، حدّث السطرين في `PRIVACY-DRAFT.md` والنموذج.

## الفصل عن Wati

هذا المسار **لا يمس** `src/lib/newsletter/` (أرقام الجوال عبر Wati)، وذلك النظام يبقى معطّلاً.
لا بريد يذهب إلى Wati، ولا رقم يذهب إلى Supabase.
