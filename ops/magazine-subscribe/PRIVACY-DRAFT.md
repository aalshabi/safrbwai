# مسودة نص الخصوصية — اشتراك المجلة

**أرشيف تاريخي، لا يُستخدم للإطلاق.** النص المعمول عليه في فرع المراجعة
موجود في `src/components/legal-page.tsx`، وتفاصيله في
`PRIVACY-RESEND-REVIEW.md`. هذه المسودة القديمة تذكر أخبار السفر وإلغاءً
يدويًا، بينما الواجهة الحالية للمجلة فقط ورابط الإلغاء مبني؛ لا تنسخها إلى الموقع.

**الحالة: غير معتمدة، وغير مطبّقة.** لم تُضف إلى `src/app/privacy/page.tsx`.
قاعدة 3 في `CLAUDE.md`: لا تتغيّر نصوص الخصوصية بلا اعتماد عبدالله.

اقرأها، وعدّل ما تشاء، ثم قل «اعتمد نص الخصوصية» لأطبّقها.

---

## النص المقترح (عربي)

### الاشتراك في المجلة والنشرة

إذا اشتركت في مجلة سافر بوعي أو في أخبار السفر، نحفظ:

- **بريدك الإلكتروني** — لنرسل لك ما اشتركت فيه، ولا شيء غيره.
- **ما اخترت استقباله** — المجلة، أو أخبار السفر، أو كليهما.
- **وقت موافقتك، والصفحة التي اشتركت منها** — لنثبت أن الاشتراك تمّ بطلبك أنت.

**لا نحفظ** اسمك، ولا عنوان الـIP، ولا أي بيانات عن تصفحك للموقع مع اشتراكك.

**لا نبيع بريدك، ولا نؤجّره، ولا نشاركه مع أي جهة إعلانية أو تجارية.**

تُحفظ البيانات لدى Supabase، ولا يصل إليها إلا خادم الموقع.

**إلغاء الاشتراك:** راسلنا على SafrBwai@gmail.com من البريد المشترك، أو اطلب الإلغاء
في أي رسالة تصلك منا، ويُحذف بريدك من القائمة. الإلغاء يدوي اليوم، فقد يستغرق يوماً أو
يومين؛ ولا نرسل لك شيئاً بعده.

الاشتراك اختياري تماماً: أدوات مراجعة العروض في الموقع تعمل كاملة بلا اشتراك،
ولا تطلب منك بريداً.

---

## English

### Magazine and newsletter signup

If you subscribe to the SafrBwai magazine or to travel news, we store:

- **Your email address** — to send you what you subscribed to, and nothing else.
- **What you chose to receive** — the magazine, travel news, or both.
- **When you consented, and which page you subscribed from** — so we can show the
  subscription was your own request.

We do **not** store your name, your IP address, or any browsing data alongside it.

**We do not sell, rent, or share your address with any advertiser or commercial party.**

The data is held with Supabase and is reachable only by the site's server.

**Unsubscribing:** write to SafrBwai@gmail.com from the subscribed address, or ask to
unsubscribe in reply to any message we send, and your address is removed from the list.
Unsubscribing is handled by hand today, so it may take a day or two; nothing is sent to
you after that.

Subscribing is entirely optional: the site's offer-review tools work fully without it
and never ask for an email.

---

## قبل الاعتماد — نقطتان

1. **الإلغاء يدوي، والنص يقول ذلك.** عُدِّل السطر في 2026-12-29 بقرار عبدالله، بدل الوعد
   السابق برابط إلغاء تلقائي لم يُبنَ. متى بُني رابط الإلغاء، يُحدَّث هذا السطر في الاتجاه
   المعاكس — ولا يُترك واعداً بأقل مما يفعله النظام.
2. **الإلغاء اليدوي يمرّ على عبدالله شخصياً.** كل طلب إلغاء يصل إلى SafrBwai@gmail.com
   ويُنفَّذ بحذف الصف من جدول `magazine_subscribers`. هذا مقبول عند عشرات المشتركين،
   وغير عملي عند المئات: ابنِ رابط الإلغاء قبل أن تكبر القائمة، لا بعد أن تكبر.
3. **Supabase مذكورة بالاسم.** إن انتقلت القائمة لاحقاً إلى خدمة أخرى، يتغيّر هذا السطر معها.


---

## تحديث 2026-12-29 — رابط الإلغاء بُني

هذه المسودة كانت تصف إلغاءً يدوياً، وحذّرت أن اليدوي لا يتوسّع. بُني الرابط اليوم، فانقلب النص.

**ما تغيّر في الوعد:** من «راسلنا ونحذفه خلال يوم أو يومين» إلى «اضغط الرابط فيُحذف في حينه».
وهذا وعد أقوى، فصار شرطاً ملزماً: **كل رسالة تخرج يجب أن تحمل الرابط**، وإلا صار نص السياسة كاذباً.
التفاصيل التقنية في `README.md`.

**ما بقي يدوياً:** الحالة التي يتعطّل فيها الرابط. وهو احتياط لا أساس، والبريد باقٍ في النص لهذا السبب.

**ما لم يتغيّر:** لا نحفظ اسماً ولا IP، ولا نبيع البريد ولا نؤجّره، والبيانات لدى Supabase بالاسم.

**تنبيه:** اختبار `product-integrity.test.ts` كان يمنع ذكر «رابط إلغاء» في السياسة — لأنه لم يكن
موجوداً. اليوم انقلب الحارس: صار يشترط ذكر الرابط ويمنع العودة لوصف الإلغاء بأنه يدوي. لو عُطّل
الرابط يوماً، يُعاد قلب الاختبار والنص معاً، لا أحدهما.
