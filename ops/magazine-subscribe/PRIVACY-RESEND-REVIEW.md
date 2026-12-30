# تعديل الخصوصية المقترح للمراجعة

**غير معتمد وغير مطبق في صفحة الموقع.** قبل تفعيل إرسال المجلة، يعتمد عبدالله
نصًا يوضح أن البريد ينتقل إلى خدمة الإرسال Resend. النص الحالي يذكر Supabase
فقط ويذكر أخبار السفر، بينما الإرسال المبني في هذا الفرع للمجلة وحدها.

الصياغة المقترحة لاستبدال فقرة «الاشتراك في المجلة والنشرة» بالعربية:

> إذا اشتركت في مجلة سافر بوعي، نحفظ بريدك الإلكتروني، ووقت موافقتك، والصفحة
> التي اشتركت منها، لنرسل لك أعداد المجلة التي وافقت على استلامها. لا نحفظ
> اسمك أو عنوان IP أو بيانات تصفحك ضمن الاشتراك. تُحفظ القائمة لدى Supabase،
> ويُرسل عنوانك إلى Resend لمعالجة إرسال العدد. لا نبيع البريد أو نؤجره أو
> نستخدمه للإعلانات. تتضمن كل رسالة رابط إلغاء؛ عند تأكيد الإلغاء يُحذف
> بريدك من قائمة الاشتراك، ويمكنك مراسلتنا على safrbwai@gmail.com إذا
> تعذر الرابط. الاشتراك اختياري ولا يؤثر في استخدام أدوات الموقع.

والصياغة المقترحة بالإنجليزية:

> If you subscribe to the SafrBwai magazine, we store your email address,
> consent time and signup page to send the issues you requested. We do not
> store your name, IP address or browsing data with your subscription. The
> list is stored with Supabase, and your email address is sent to Resend to
> deliver the issue. We do not sell, rent or use the address for advertising.
> Each message includes an unsubscribe link; confirming it removes your
> address from the list. If it fails, write to safrbwai@gmail.com. Signup is
> optional and does not affect the site's tools.

قبل اعتماد النص، تحقق من شروط المعالجة والاحتفاظ لدى المزود، ثم حدث السياسة
واختبار `product-integrity.test.ts` معًا. لا تفعّل الاشتراك قبل ذلك.
