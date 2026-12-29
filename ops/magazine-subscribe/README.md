# الاشتراك في المجلة — تشغيل

النظام **مبني ومعطّل**. لا يظهر الحقل لأي زائر، ولا يُحفظ أي بريد، حتى تُنفَّذ الخطوات الثلاث أدناه بالترتيب.

## 1) اعتماد نص الخصوصية

`PRIVACY-DRAFT.md` في هذا المجلد هو النص المقترح لإضافته إلى `src/app/privacy/page.tsx`.
**لم يُضَف بعد**، لأن تغيير نصوص الخصوصية يحتاج اعتمادك (قاعدة 3 في `CLAUDE.md`).

نموذج يجمع بريداً وصفحة خصوصية لا تذكره = عيب منتج، لا فجوة صياغة. لا تُفعّل قبل الاعتماد.

## 2) جدول قاعدة البيانات

في Supabase ← SQL Editor:

```sql
-- citext لا text: الكود يطبّع النطاق بحروف صغيرة لكنه يُبقي حالة ما قبل @
-- كما هي (RFC تعتبرها ذات دلالة). مع text يصير Ali@x.com و ali@x.com صفّين
-- لنفس الشخص، فيصله العدد مرتين، ورابط الإلغاء يحذف صفاً ويُبقي الآخر.
-- مُختبَر على Postgres 16 في 2026-12-29: text أنتج صفّين وبقي صف بعد الحذف،
-- وcitext أنتج صفاً واحداً وحُذف بالكامل أياً كانت حالة الأحرف.
create extension if not exists citext;

create table public.magazine_subscribers (
  email          citext primary key,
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
| `MAGAZINE_UNSUBSCRIBE_SECRET` | سر توقيع روابط الإلغاء — **32 حرفاً فأكثر**. ولّده بـ`openssl rand -base64 48`. بدونه يبقى الاشتراك معطّلاً عمداً. تدويره يبطل كل رابط أُرسل. |
| `SUPABASE_SERVICE_ROLE_KEY` | مفتاح service_role | **سرّي.** بلا `NEXT_PUBLIC_` إطلاقاً |
| `MAGAZINE_SUBSCRIBE_TABLE` | (اختياري) | الافتراضي `magazine_subscribers` |

**عبدالله يدخل المفاتيح بنفسه.** لا تُكتب في المستودع ولا في المحادثة.

`SUPABASE_SERVICE_ROLE_KEY` يتجاوز كل قواعد RLS. لو تسرّب إلى المتصفح، يُقرأ كل شيء في
المشروع. ولهذا يُقرأ في `src/app/api/magazine-subscribe/route.ts` على الخادم فقط.

## ما لم يُبنَ بعد

- **إرسال المجلة:** لا خدمة بريد ولا قالب رسالة. هذا هو الناقص الوحيد الكبير.
- **شرط ملزم على من يبني الإرسال:** سياسة الخصوصية تقول الآن حرفياً إن **في كل رسالة رابط إلغاء**.
  فكل رسالة تخرج يجب أن تحمل:
  - رابطاً من `createUnsubscribeToken(email, config.unsubscribeSecret)` في
    `src/lib/magazine-subscribe/token.ts`، بالشكل `https://www.safrbwai.com/unsubscribe?t=<token>`
  - وترويسَتَي RFC 8058:
    `List-Unsubscribe: <https://www.safrbwai.com/api/magazine-subscribe/unsubscribe?t=<token>>, <mailto:SafrBwai@gmail.com>`
    و`List-Unsubscribe-Post: List-Unsubscribe=One-Click`
  رسالة تخرج بلا رابط تجعل نص السياسة كاذباً — وهذا خطأ منتج لا خطأ صياغة.

## ما بُني في 2026-12-29

رابط الإلغاء. التصميم وأسبابه:

- **الرابط موقَّع (HMAC-SHA256)** فلا يُزوَّر: من يملك رابطاً لا يقدر تعديله ليحذف بريد غيره.
- **لا ينتهي أبداً.** الناس تلغي من أقدم رسالة في البريد؛ رابط بمهلة يصير رابطاً ميتاً وشكوى.
- **لا يحتاج قاعدة بيانات.** البريد نفسه داخل الرمز، فالإلغاء يعمل ولو حُذف الصف أو أُعيد بناء الجدول.
- **الفتح لا يحذف.** `GET /unsubscribe` يعرض زراً، و`POST` وحده يحذف. السبب: ماسحات الروابط في
  الشركات وعملاء البريد تفتح كل رابط في الرسالة للفحص؛ لو حذف الفتح، لأُلغي اشتراك قارئ لم يضغط شيئاً.
- **استثناء واحد:** ضغطة واحدة من داخل عميل البريد (RFC 8058) ترسل POST مباشرة، وهي فعل متعمَّد
  من القارئ عبر زر «إلغاء الاشتراك» في برنامجه، فتُنفَّذ.
- **الحذف حقيقي** (`DELETE`) لا علامة `unsubscribed`: صفّ محفوظ بعلامة ما زال هو البريد، ما زال محفوظاً.
- **لا تحديد معدّل على مسار الإلغاء.** مَن يخرج من قائمة لا يُخنَق؛ «طلبات كثيرة» تُقرأ رفضاً لخروجه.
