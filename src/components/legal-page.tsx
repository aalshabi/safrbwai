"use client";

import { AlertTriangle, ScrollText } from "lucide-react";
import { useLanguage } from "@/lib/i18n/provider";
import { PageHeader } from "@/components/shared/page-header";

type Doc = "privacy" | "terms";
type LegalLink = { href: string; label: string };
type Section = { h: string; p: string; links?: readonly LegalLink[] };

export const LEGAL_APPROVAL_NOTICE = {
  ar: "معتمدة من مالك المنتج. لا تمثل مراجعة قانونية مستقلة.",
  en: "Approved by the Product Owner. This is not independent legal review.",
};

const TITLES: Record<Doc, { ar: string; en: string }> = {
  privacy: { ar: "سياسة الخصوصية", en: "Privacy Policy" },
  terms: { ar: "الشروط والأحكام", en: "Terms & Conditions" },
};

export const LEGAL_CONTENT: Record<Doc, Record<"ar" | "en", Section[]>> = {
  privacy: {
    ar: [
      {
        h: "نطاق الخدمة",
        p: "سافر بوعي أداة لمراجعة عروض السفر من نصها، سواء لُصق، أو استُخرج على جهازك من ملف PDF أو صورة، أو من الصفحة العامة لرابط العرض. لا يوجد تسجيل دخول أو حسابات مستخدمين مفعّلة في التدفق الحالي.",
      },
      {
        h: "المصادر المدعومة",
        p: "تدعم الواجهة العاملة تحليل النص، واستخراج النص من ملفات PDF والصور على جهازك، وقراءة الصفحة العامة لرابط العرض، وبحث هوية الفندق. لا تُرسل ملفات PDF ولا الصور ولا الصفحات إلى API التحليل؛ يُرسل النص الذي تراجعه وتؤكده فقط.",
      },
      {
        h: "قراءة ملفات PDF والصور",
        p: "عند اختيار ملف PDF أو صورة، يُقرأ نصهما على جهازك داخل المتصفح ولا يُرفعان إلى خوادمنا. تُقرأ الصورة بتقنية التعرف الضوئي على النص (OCR) التي تُحمَّل ملفاتها من موقعنا فقط، ولا تُحفظ الصورة ولا نصها. يُرسل فقط النص الذي تراجعه وتؤكده للتحليل، مثل النص الملصق.",
      },
      {
        h: "قراءة رابط العرض",
        p: "عند طلب قراءة رابط، يُرسل الرابط إلى خادم سافر بوعي، فيفتح الخادم الصفحة العامة مرة واحدة باسم SafrBwaiBot ويستخرج نصها ويعيده إليك للمراجعة. يرى الموقع صاحب الرابط عنوان خادمنا لا عنوانك، ولا تُرسل ملفات تعريف الارتباط (cookies). لا نقرأ إلا الصفحات العامة، ونحترم ملف robots.txt للموقع، ولا نفتح العناوين الداخلية أو الخاصة. لا يُحفظ الرابط ولا الصفحة ولا نصها، ولا يُسجَّل الرابط في سجلات التشغيل. لا تُدخل رابطًا يحتوي رقم حجز أو بيانات شخصية.",
      },
      {
        h: "بحث هوية الفندق",
        p: "عند استخدام بحث هوية الفندق، يرسل خادم سافر بوعي اسم الفندق، والمدينة الاختيارية، ولغة الواجهة المختارة إلى Google Places API (New) لإرجاع معلومات هوية المكان. لا يُرسل نص عرض السفر إلى Google ضمن هذا البحث، ولا يتصل المتصفح بـGoogle Places مباشرة.",
      },
      {
        h: "معالجة Google والمرجع القانوني",
        p: "تعالج Google مدخلات بحث الفندق وبيانات المكان وفق سياسة الخصوصية الخاصة بها. استخدم بحث الفندق فقط ببيانات غير حساسة، ولا تُدخل أسماء أشخاص أو بيانات حجز أو دفع أو هوية.",
        links: [
          { href: "https://policies.google.com/privacy", label: "سياسة خصوصية Google" },
        ],
      },
      {
        h: "تخزين وسجلات بحث الفندق",
        p: "لا يحفظ الإصدار الأول استعلام بحث الفندق أو استجابة Google الخام أو أسماء الفنادق أو العناوين أو الإحداثيات أو Place ID في قاعدة بيانات. قد تُسجل فقط بيانات تشغيلية عامة مثل Request ID وفئة الحالة والمدة وعدد النتائج واللغة، دون اسم الفندق أو المدينة أو محتوى الاستجابة.",
      },
      {
        h: "معالجة نص العرض",
        p: "عند طلب التحليل، يُرسل نص العرض إلى API التحليل لتنفيذ الطلب بواسطة محرك حتمي قائم على قواعد، دون AI أو LLM.",
      },
      {
        h: "التخزين والتسجيل",
        p: "لا يحفظ التطبيق نص العرض أو نتيجة التحليل في قاعدة بيانات، ولا يُسجل نص العرض أو الدليل المختصر في سجلات التشغيل.",
      },
      {
        h: "الدليل والنسخ",
        p: "قد يظهر دليل مختصر مأخوذ من نص العرض داخل نتيجة التحليل الحالية. لا يدخل هذا الدليل في نص نسخ الأسئلة أو الملخص، ولا يُخزّن.",
      },
      {
        h: "معرّف الطلب",
        p: "قد يظهر Request ID عند بعض أخطاء التطبيق لأغراض الدعم. لا يتضمن معرّف الطلب نص العرض أو الدليل.",
      },
      {
        h: "الاشتراك في المجلة والنشرة",
        p: "إذا اشتركت في مجلة سافر بوعي أو في أخبار السفر، نحفظ بريدك الإلكتروني لنرسل لك ما اشتركت فيه ولا شيء غيره، وما اخترت استقباله (المجلة أو أخبار السفر أو كليهما)، ووقت موافقتك والصفحة التي اشتركت منها لنثبت أن الاشتراك تمّ بطلبك أنت. لا نحفظ اسمك ولا عنوان الـIP ولا أي بيانات عن تصفحك للموقع مع اشتراكك. لا نبيع بريدك ولا نؤجّره ولا نشاركه مع أي جهة إعلانية أو تجارية. تُحفظ البيانات لدى Supabase، ولا يصل إليها إلا خادم الموقع. لإلغاء الاشتراك: في كل رسالة تصلك منا رابط إلغاء خاص بك؛ تفتحه وتضغط زر التأكيد، فيُحذف بريدك من القائمة في حينه ولا نرسل لك شيئًا بعده. الرابط لا ينتهي، فيعمل ولو فتحت أقدم رسالة في بريدك، ولا يطلب منك تسجيل دخول ولا سبباً. ولو تعذّر الرابط، راسلنا على SafrBwai@gmail.com من البريد المشترك ونحذفه يدويًا. الاشتراك اختياري تمامًا: أدوات مراجعة العروض في الموقع تعمل كاملة بلا اشتراك، ولا تطلب منك بريدًا.",
      },
      {
        h: "الملاحظات والتحليلات",
        p: "جمع الملاحظات غير مفعّل. نقيس عدد الزيارات بشكل مجمّع عبر Vercel Web Analytics دون ملفات تعريف الارتباط (cookies): الصفحة المزارة، والموقع الذي جئت منه، والبلد، ونوع الجهاز والمتصفح ونظام التشغيل، ومعاملات الحملة (utm). نحذف بقية معاملات الرابط قبل الإرسال، فلا يدخل في هذا القياس نص العرض أو الرابط الذي تطلب قراءته أو النتيجة أو أي بيانات تُدخلها. ونرسل إلى Vercel Web Analytics أيضًا، دون ملفات تعريف الارتباط، أربعة أحداث محددة فقط: بدء التحليل واكتماله وفشله ونسخ المخرجات، ومع كل حدث لغة الواجهة ومصدر الحملة (utm_source) ونوع المخرَج المنسوخ فقط. لا يدخل نص العرض أو الدليل أو النتيجة أو الاسم أو معلومات الاتصال أو الدفع في حمولة القياس.",
      },
      {
        h: "المحتوى المضمّن من X وتيك توك",
        p: "تعرض الصفحة الرئيسية منشورات سافر بوعي على X وفيديوهاته على تيك توك بالتضمين الرسمي للمنصتين. لا يُحمَّل أي محتوى منهما عند فتح الصفحة، بل عند وصولك بالتمرير إلى قسم «من قنوات سافر بوعي»؛ عندها يتصل متصفحك مباشرة بخوادم X أو تيك توك، وقد تجمع المنصة بيانات مثل عنوان IP ومعلومات المتصفح وتضع ملفات تعريف الارتباط وفق سياستها. لا يرسل سافر بوعي إليهما أي بيانات عنك، ولا يتلقى منهما بيانات عنك.",
      },
      {
        h: "تفضيلات المتصفح",
        p: "قد تبقى تفضيلات اللغة والمظهر محليًا في متصفحك لتطبيق اختيارك عند الزيارات اللاحقة.",
      },
      {
        h: "مساعد الاستخدام",
        p: "قد يحفظ مساعد الاستخدام محليًا حالة إكمال الجولة أو تخطيها على هذا الجهاز. لا يحفظ نص العرض أو نتيجة التحليل أو أي بيانات شخصية.",
      },
      {
        h: "سلامة الإدخال",
        p: "لا تُدخل بيانات شخصية أو معلومات دفع ضمن نص العرض. استخدم نصًا غير حساس أو مجهّلًا.",
      },
    ],
    en: [
      {
        h: "Service scope",
        p: "SafrBwai is a tool for reviewing travel offers from their text, whether pasted, extracted on your device from a PDF or an image, or taken from the public page of the offer's link. Sign-in and user accounts are not enabled in the current flow.",
      },
      {
        h: "Supported sources",
        p: "The working interface supports text analysis, extracting text from PDF files and images on your device, reading the public page of an offer link, and hotel identity search. PDF files, images and pages are not sent to the analysis API; only the text you review and confirm is sent.",
      },
      {
        h: "Reading PDF files and images",
        p: "When you choose a PDF or an image, its text is read on your device inside the browser and the file is not uploaded to our servers. Images are read with optical character recognition (OCR), whose files load from our site only; neither the image nor its text is stored. Only the text you review and confirm is sent for analysis, like pasted text.",
      },
      {
        h: "Reading an offer link",
        p: "When you ask us to read a link, the link is sent to the SafrBwai server, which opens the public page once as SafrBwaiBot, extracts its text and returns it to you for review. The linked site sees our server's address, not yours, and no cookies are sent. We read public pages only, honour the site's robots.txt, and never open internal or private addresses. The link, the page and its text are not stored, and the link is not written to operational logs. Don't enter a link that contains a booking number or personal data.",
      },
      {
        h: "Hotel identity search",
        p: "When you use hotel identity search, the SafrBwai server sends the hotel name, optional city, and selected interface language to Google Places API (New) to return place identity information. Travel-offer text is not sent to Google as part of this search, and the browser does not call Google Places directly.",
      },
      {
        h: "Google processing and legal reference",
        p: "Google processes the hotel-search input and place data under its Privacy Policy. Use hotel search only with non-sensitive information, and do not enter personal names, booking data, payment data, or identity information.",
        links: [
          { href: "https://policies.google.com/privacy", label: "Google Privacy Policy" },
        ],
      },
      {
        h: "Hotel-search storage and logs",
        p: "The first release does not persist the hotel-search query, raw Google response, hotel names, addresses, coordinates, or Place ID in a database. Only general operational metadata such as the SafrBwai Request ID, status category, latency, result count, and locale may be logged, without the hotel name, city, or response content.",
      },
      {
        h: "Offer-text processing",
        p: "When analysis is requested, the offer text is sent to the analysis API and processed by a deterministic rule-based engine, without AI or an LLM.",
      },
      {
        h: "Storage and logging",
        p: "The application does not store the offer text or analysis result in a database, and it does not log the offer text or short evidence in operational logs.",
      },
      {
        h: "Evidence and copied output",
        p: "Short evidence taken from the offer text may appear in the current analysis result. It is excluded from copied questions and summaries and is not stored.",
      },
      {
        h: "Request ID",
        p: "A Request ID may appear for some application errors to support troubleshooting. The identifier does not contain the offer text or evidence.",
      },
      {
        h: "Magazine and newsletter signup",
        p: "If you subscribe to the SafrBwai magazine or to travel news, we store your email address to send you what you subscribed to and nothing else, what you chose to receive (the magazine, travel news, or both), and when you consented and which page you subscribed from, so we can show the subscription was your own request. We do not store your name, your IP address, or any browsing data alongside it. We do not sell, rent, or share your address with any advertiser or commercial party. The data is held with Supabase and is reachable only by the site's server. To unsubscribe: every message we send carries your own unsubscribe link; open it, press the confirm button, and your address is deleted from the list there and then, with nothing sent to you afterwards. The link does not expire, so it still works in the oldest message in your inbox, and it asks for no login and no reason. If the link fails, write to SafrBwai@gmail.com from the subscribed address and we will remove it by hand. Subscribing is entirely optional: the site's offer-review tools work fully without it and never ask for an email.",
      },
      {
        h: "Feedback and analytics",
        p: "Feedback collection is disabled. We count visits in aggregate with Vercel Web Analytics, without cookies: the page visited, the site you came from, country, device type, browser and operating system, and campaign (utm) parameters. All other link parameters are removed before sending, so offer text, a link you ask us to read, results and anything you enter never reach this measurement. We also send Vercel Web Analytics, without cookies, only four allowlisted events: analysis start, completion, failure, and output copy, each with nothing but the interface language, the campaign source (utm_source), and the copied output type; offer text, evidence, results, names, contact information, and payment details cannot enter that payload.",
      },
      {
        h: "Embedded content from X and TikTok",
        p: "The homepage shows SafrBwai posts on X and its videos on TikTok through each platform's official embed. Nothing is loaded from either platform when the page opens, only when you scroll to the «From SafrBwai channels» section; your browser then connects directly to X or TikTok, which may collect data such as your IP address and browser information and set cookies under its own policy. SafrBwai sends them no data about you and receives no data about you from them.",
      },
      {
        h: "Browser preferences",
        p: "Language and theme preferences may remain locally in your browser so the application can remember your choices.",
      },
      {
        h: "Usage guide",
        p: "The usage guide may store only the guide completion or skip state locally on this device. It does not store offer text, analysis results, or personal data.",
      },
      {
        h: "Input safety",
        p: "Do not enter personal or payment information in the offer text. Use non-sensitive or anonymized text.",
      },
    ],
  },
  terms: {
    ar: [
      {
        h: "طبيعة الخدمة",
        p: "سافر بوعي أداة استشارية تحلل النص الذي يقدمه المستخدم فقط في التدفق العامل حاليًا. النتائج تساعد على مراجعة المعلومات المذكورة ولا تمثّل نصيحة نهائية أو ضمانًا.",
      },
      {
        h: "نطاق الخدمة الحالي",
        p: "يُحلَّل نص العرض فقط. يمكن استخراج النص من ملف PDF أو صورة على جهازك، أو من الصفحة العامة لرابط العرض، ثم مراجعته قبل التحليل. القراءة الآلية للصور وللصفحات قد تخطئ أو تُغفل جزءًا من المحتوى، ومسؤولية مراجعة النص على المستخدم قبل التحليل. ملاحظات الرابط إرشادية للتحقق وليست حكمًا على موثوقية الموقع. بحث هوية الفندق مفعّل ويرسل اسم الفندق والمدينة الاختيارية ولغة الواجهة إلى Google Places API (New). ميزات الحسابات غير مفعّلة.",
      },
      {
        h: "بيانات الفندق الرسمية",
        p: "يعرض بحث الفنادق حقول هوية مكان محدودة مصدرها Google Places API (New)، مثل الاسم والعنوان والموقع وحالة النشاط ورابط المصدر. التقييم وعدد المراجعات والمراجعات والصور والأسعار والتوفر ليست ضمن الإصدار الأول.",
      },
      {
        h: "شروط Google والإسناد",
        p: "تظل بيانات المكان من Google خاضعة لشروط Google Maps Platform وسياسة خصوصية Google. يظهر إسناد Google Maps ورابط المصدر مع البيانات. لا تكشط سافر بوعي صفحات Google Maps ولا تعرض بيانات تجريبية على أنها بيانات حقيقية.",
        links: [
          { href: "https://cloud.google.com/maps-platform/terms", label: "شروط Google Maps Platform" },
          { href: "https://policies.google.com/privacy", label: "سياسة خصوصية Google" },
        ],
      },
      {
        h: "حدود بيانات الفندق",
        p: "المعلومات المصدرية قد تكون ناقصة أو متغيرة أو غير محدثة، ولا تمثل تحققًا مستقلًا أو توصية من سافر بوعي. تحقّق من اسم الفندق وموقعه وحالته مع الفندق أو مصدره الرسمي قبل اتخاذ قرار.",
      },
      {
        h: "التحقق من البائع",
        p: "لا تتحقق سافر بوعي من هوية البائع أو صفته أو قدرته على تنفيذ العرض.",
      },
      {
        h: "لا حجز أو دفع",
        p: "لا تنفذ سافر بوعي حجزًا أو دفعًا. يجب التحقق من المصدر الرسمي قبل أي حجز أو التزام مالي.",
      },
      {
        h: "لا ضمان للسعر أو العرض",
        p: "لا نضمن دقة السعر أو التوفّر أو السياسات أو صحة العرض. قد تكون المعلومات ناقصة أو متغيرة، والنتائج استشارية فقط.",
      },
      {
        h: "سلامة الإدخال",
        p: "لا تُدخل بيانات شخصية أو معلومات دفع. استخدم نصًا غير حساس أو مجهّلًا عند تجربة الخدمة.",
      },
      {
        h: "الاستخدام المقبول",
        p: "توافق على عدم إساءة استخدام الخدمة أو تقديم محتوى غير قانوني أو ضار أو منتهك لحقوق الغير.",
      },
      {
        h: "الملكية الفكرية",
        p: "جميع حقوق الخدمة وتصميمها ومحتواها محفوظة، ولا يجوز إعادة استخدامها دون إذن.",
      },
      {
        h: "حدود المسؤولية",
        p: "تُقدَّم الخدمة «كما هي» دون ضمانات. لا نتحمّل مسؤولية قرار سفر أو خسارة تنتج عن الاعتماد على النتائج.",
      },
      {
        h: "التعديلات",
        p: "قد نحدّث هذه الشروط أو الخدمة، ويظهر أي تحديث عند نشره.",
      },
    ],
    en: [
      {
        h: "Nature of the service",
        p: "SafrBwai is an advisory tool that analyzes only the text provided by the user in the current working flow. Results help review the stated information and do not constitute final advice or a guarantee.",
      },
      {
        h: "Current service scope",
        p: "Only the offer text is analyzed. Text can be extracted on your device from a PDF or an image, or from the public page of an offer link, and reviewed before analysis. Automatic reading of images and pages can get things wrong or miss part of the content, and reviewing the text before analysis is the user's responsibility. Notes about a link are prompts to verify, not a verdict on the site's trustworthiness. Hotel identity search is enabled and sends the hotel name, optional city, and interface language to Google Places API (New). Account features are not enabled.",
      },
      {
        h: "Official hotel data",
        p: "Hotel search displays limited place-identity fields sourced from Google Places API (New), such as the name, address, location, business status, and source link. Ratings, review counts, reviews, photos, prices, and availability are not included in the first release.",
      },
      {
        h: "Google terms and attribution",
        p: "Google-sourced place data remains subject to the Google Maps Platform Terms and Google Privacy Policy. Google Maps attribution and a source link appear with the data. SafrBwai does not scrape Google Maps pages or present preview data as real data.",
        links: [
          { href: "https://cloud.google.com/maps-platform/terms", label: "Google Maps Platform Terms" },
          { href: "https://policies.google.com/privacy", label: "Google Privacy Policy" },
        ],
      },
      {
        h: "Hotel-data limitations",
        p: "Source information may be incomplete, change, or become outdated, and it is not independent verification or a recommendation by SafrBwai. Verify the hotel name, location, and status with the hotel or its official source before deciding.",
      },
      {
        h: "Seller verification",
        p: "SafrBwai does not verify the seller’s identity, status, or ability to fulfill the offer.",
      },
      {
        h: "No booking or payment",
        p: "SafrBwai does not make bookings or process payments. Verify with the official source before booking or making a financial commitment.",
      },
      {
        h: "No price or offer guarantee",
        p: "We do not guarantee the accuracy of a price, availability, policy, or offer. Information may be incomplete or change, and results are advisory only.",
      },
      {
        h: "Input safety",
        p: "Do not enter personal or payment information. Use non-sensitive or anonymized text when trying the service.",
      },
      {
        h: "Acceptable use",
        p: "You agree not to misuse the service or submit unlawful, harmful, or rights-infringing content.",
      },
      {
        h: "Intellectual property",
        p: "All service rights, design, and content are reserved and may not be reused without permission.",
      },
      {
        h: "Limitation of liability",
        p: "The service is provided \"as is\" without warranties. We are not liable for a travel decision or loss arising from reliance on the results.",
      },
      {
        h: "Changes",
        p: "We may update these terms or the service, and any update appears when published.",
      },
    ],
  },
};

export function LegalPage({ doc }: { doc: Doc }) {
  const { locale } = useLanguage();
  const title = TITLES[doc][locale];
  const sections = LEGAL_CONTENT[doc][locale];

  return (
    <>
      <PageHeader icon={ScrollText} title={title} subtitle="" />
      <div className="container -mt-8 pb-20">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm font-medium text-amber-800 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 size-5 shrink-0" />
            <span>{LEGAL_APPROVAL_NOTICE[locale]}</span>
          </div>

          <div className="space-y-6 rounded-2xl border border-border bg-card p-6 md:p-8">
            {sections.map((s, i) => (
              <section key={i} className="space-y-1.5">
                <h2 className="font-display text-lg font-bold text-foreground">
                  <span className="ltr-nums text-teal">{i + 1}.</span> {s.h}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.p}</p>
                {s.links && (
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {s.links.map((link) => (
                      <li key={link.href}>
                        <a
                          className="font-medium text-teal underline underline-offset-4 hover:text-teal/80"
                          href={link.href}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
